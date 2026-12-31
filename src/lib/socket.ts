import { apiClient, ApiError } from '../api/client';
import type { RealtimeMessageEvent } from '../types';

export type RealtimeEventHandler<T = any> = (event: RealtimeMessageEvent<T>) => void;
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export class RealtimeClient {
  private socket: WebSocket | null = null;
  private listeners: Map<string, Set<RealtimeEventHandler>> = new Map();
  private statusListeners: Set<(status: ConnectionStatus) => void> = new Set();
  private status: ConnectionStatus = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;
  private reconnectTimeout: any = null;
  private pingInterval: any = null;
  private isExplicitlyClosed = false;
  /** True from a ping until anything arrives; still true at the next ping means the connection is dead. */
  private isAwaitingReply = false;
  private isRequestingTicket = false;
  /** Raised by every connect and disconnect, so a ticket that arrives late is ignored. */
  private connectAttempt = 0;
  private activeSubscriptions: Set<string> = new Set(['*']);

  constructor() {
    // Auto-connect if token exists
    if (typeof window !== 'undefined') {
      const token = apiClient.getToken();
      if (token) {
        this.connect();
      }
    }
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  private setStatus(newStatus: ConnectionStatus) {
    this.status = newStatus;
    this.statusListeners.forEach((listener) => {
      try {
        listener(newStatus);
      } catch (err) {
        console.error('[RealtimeClient] Status listener error:', err);
      }
    });
  }

  public onStatusChange(callback: (status: ConnectionStatus) => void): () => void {
    this.statusListeners.add(callback);
    callback(this.status);
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  /**
   * Opens the live connection. The login token never goes in the URL (URLs end up in proxy logs); a short-lived
   * single-use ticket does, so every connection, including each reconnect, asks for a new one first.
   */
  public connect(): void {
    const token = apiClient.getToken();
    if (!token) {
      this.setStatus('disconnected');
      return;
    }

    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    if (this.isRequestingTicket) return;

    this.isExplicitlyClosed = false;
    this.setStatus(this.reconnectAttempts > 0 ? 'reconnecting' : 'connecting');

    const attempt = ++this.connectAttempt;
    this.isRequestingTicket = true;
    apiClient
      .post<{ ticket: string }>('/auth/socket-ticket', undefined, { skipAuthRedirect: true })
      .then(({ ticket }) => {
        if (attempt !== this.connectAttempt) return; // disconnected while waiting
        this.isRequestingTicket = false;
        this.openSocket(ticket);
      })
      .catch((err: unknown) => {
        if (attempt !== this.connectAttempt) return;
        this.isRequestingTicket = false;
        this.setStatus('disconnected');
        const status = err instanceof ApiError ? err.status : 0;
        // This login may not open a live connection, so asking again cannot help.
        if (status === 401 || status === 403) return;
        this.scheduleReconnect();
      });
  }

  private openSocket(ticket: string): void {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/ws?ticket=${encodeURIComponent(ticket)}`;

      const ws = new WebSocket(wsUrl);
      this.socket = ws;

      ws.onopen = () => {
        if (this.socket !== ws) return;
        this.setStatus('connected');
        this.reconnectAttempts = 0;
        this.reconnectDelay = 1000;

        // Start ping heartbeat
        this.startHeartbeat();

        // Resubscribe to channels
        this.activeSubscriptions.forEach((channel) => {
          this.send({ type: 'subscribe', channel });
        });
      };

      ws.onmessage = (event) => {
        if (this.socket !== ws) return;
        this.isAwaitingReply = false;
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'event' && payload.event) {
            this.dispatchEvent(payload.event, payload);
          } else if (payload.type === 'pong') {
            // Heartbeat ACK
          }
        } catch (err) {
          console.error('[RealtimeClient] Error parsing incoming WebSocket frame:', err);
        }
      };

      ws.onclose = () => {
        if (this.socket !== ws) return;
        this.stopHeartbeat();
        this.setStatus('disconnected');
        if (!this.isExplicitlyClosed) {
          this.scheduleReconnect();
        }
      };

      ws.onerror = (err) => {
        if (this.socket !== ws) return;
        console.warn('[RealtimeClient] WebSocket error:', err);
        if (ws.readyState === WebSocket.OPEN) {
          try { ws.close(); } catch {}
        }
      };
    } catch (err) {
      console.error('[RealtimeClient] Failed to initialize WebSocket:', err);
      this.scheduleReconnect();
    }
  }

  public disconnect(): void {
    this.isExplicitlyClosed = true;
    this.connectAttempt++;
    this.isRequestingTicket = false;
    this.stopHeartbeat();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.socket) {
      const currentSocket = this.socket;
      this.socket = null;

      // Nullify active event listeners to prevent unhandled close events or race conditions
      currentSocket.onmessage = null;
      currentSocket.onerror = null;
      currentSocket.onclose = null;

      if (currentSocket.readyState === WebSocket.OPEN) {
        try {
          currentSocket.close(1000, 'Client disconnected');
        } catch {}
      } else if (currentSocket.readyState === WebSocket.CONNECTING) {
        // Defer close until open to prevent browser console warning:
        // "WebSocket is closed before the connection is established"
        currentSocket.onopen = () => {
          try {
            currentSocket.close(1000, 'Client disconnected');
          } catch {}
        };
      }
    }
    this.setStatus('disconnected');
  }

  public subscribe(channel: string): void {
    this.activeSubscriptions.add(channel);
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.send({ type: 'subscribe', channel });
    }
  }

  public unsubscribe(channel: string): void {
    this.activeSubscriptions.delete(channel);
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.send({ type: 'unsubscribe', channel });
    }
  }

  public on<T = any>(event: string, handler: RealtimeEventHandler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);

    return () => {
      const set = this.listeners.get(event);
      if (set) {
        set.delete(handler);
        if (set.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  private dispatchEvent(event: string, payload: RealtimeMessageEvent): void {
    // Specific event listeners
    const specificHandlers = this.listeners.get(event);
    if (specificHandlers) {
      specificHandlers.forEach((handler) => {
        try {
          handler(payload);
        } catch (err) {
          console.error(`[RealtimeClient] Error in handler for event "${event}":`, err);
        }
      });
    }

    // Wildcard listeners
    const wildcardHandlers = this.listeners.get('*');
    if (wildcardHandlers) {
      wildcardHandlers.forEach((handler) => {
        try {
          handler(payload);
        } catch (err) {
          console.error(`[RealtimeClient] Error in wildcard handler:`, err);
        }
      });
    }
  }

  private send(data: any): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    }
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.isAwaitingReply = false;
    this.pingInterval = setInterval(() => {
      if (this.isAwaitingReply) {
        this.replaceDeadSocket();
        return;
      }
      this.isAwaitingReply = true;
      this.send({ type: 'ping', timestamp: new Date().toISOString() });
    }, 25000);
  }

  /** After sleep or a network change the browser can report a dead socket as open for minutes. */
  private replaceDeadSocket(): void {
    const deadSocket = this.socket;
    this.socket = null; // its late close event is ignored
    this.stopHeartbeat();
    deadSocket?.close();
    this.setStatus('disconnected');
    this.scheduleReconnect();
  }

  private stopHeartbeat(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.warn('[RealtimeClient] Max reconnect attempts reached');
      return;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    const delay = Math.min(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts), 30000);
    this.reconnectAttempts++;

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }
}

export const realtimeClient = new RealtimeClient();
