import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { realtimeClient, ConnectionStatus } from '../lib/socket';
import { apiClient } from '../api/client';
import type {
  AppNotification,
  NotificationType,
  Message,
  Conversation,
  HandoffEvent,
  WhatsAppHealthAlert,
} from '../types';

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  soundEnabled: boolean;
  desktopEnabled: boolean;
  permission: NotificationPermission;
  wsStatus: ConnectionStatus;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (open: boolean) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  deleteNotification: (id: string) => void;
  toggleSound: () => void;
  toggleDesktop: () => void;
  requestPermission: () => Promise<NotificationPermission>;
  playChime: () => void;
  addNotification: (notification: {
    type: NotificationType;
    title: string;
    body: string;
    link?: string;
    channelType?: string;
    meta?: Record<string, any>;
  }) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const EMPTY_NOTIFICATIONS: AppNotification[] = [];

// Web Audio API synthesized chime sound — zero external assets required
function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // First tone (D5 - 587.33 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.18, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Second higher chime tone (A5 - 880 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.1);
    gain2.gain.setValueAtTime(0, now + 0.1);
    gain2.gain.linearRampToValueAtTime(0.22, now + 0.13);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.55);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
  } catch (err) {
    console.debug('[NotificationContext] Web Audio chime playback error:', err);
  }
}

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [wsStatus, setWsStatus] = useState<ConnectionStatus>(realtimeClient.getStatus());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // User notification preferences
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('omni_notification_sound') !== 'false';
  });

  const [desktopEnabled, setDesktopEnabled] = useState<boolean>(() => {
    return localStorage.getItem('omni_notification_desktop') !== 'false';
  });

  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  // Notifications are stored per tenant AND user. This provider is mounted before anyone logs in and stays
  // mounted across logout/login, so the list must be tied to the key it was loaded for: otherwise the previous
  // account's notifications stay on screen and get written into the next account's storage.
  const storageKey = user?.tenantId && user.id ? `omni_notifications_${user.tenantId}_${user.id}` : null;
  const storageKeyRef = useRef<string | null>(storageKey);
  storageKeyRef.current = storageKey;

  const [store, setStore] = useState<{ key: string | null; items: AppNotification[] }>({
    key: null,
    items: [],
  });

  // Only ever expose items that belong to the current account, even for the render before the reload below runs.
  const notifications = store.key !== null && store.key === storageKey ? store.items : EMPTY_NOTIFICATIONS;

  const setNotifications = useCallback((update: (prev: AppNotification[]) => AppNotification[]) => {
    setStore((prev) => {
      if (prev.key === null || prev.key !== storageKeyRef.current) return prev;
      return { key: prev.key, items: update(prev.items) };
    });
  }, []);

  // Load this account's saved notifications when the account changes; drop everything on logout.
  useEffect(() => {
    if (!storageKey) {
      setStore({ key: null, items: [] });
      return;
    }
    let items: AppNotification[] = [];
    try {
      // Lists saved by older versions were keyed by tenant only (or a shared "default"); they can hold another
      // account's customer message previews, so remove them instead of adopting them.
      localStorage.removeItem('omni_notifications_default');
      if (user?.tenantId) localStorage.removeItem(`omni_notifications_${user.tenantId}`);
      const saved = localStorage.getItem(storageKey);
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      if (Array.isArray(parsed)) items = parsed as AppNotification[];
    } catch {
      // Corrupt or unavailable storage: start with an empty list.
    }
    setStore({ key: storageKey, items });
  }, [storageKey]);

  // Persist only items that were loaded for the current key, never another account's list.
  useEffect(() => {
    if (!storageKey || store.key !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(store.items.slice(0, 50)));
    } catch {
      // Storage full or blocked: notifications just won't survive a reload.
    }
  }, [store, storageKey]);

  // Sync WebSocket connection with user state
  useEffect(() => {
    const token = apiClient.getToken();
    if (user || token) {
      realtimeClient.connect();
    } else {
      realtimeClient.disconnect();
    }

    const unsubscribe = realtimeClient.onStatusChange(setWsStatus);
    return () => {
      unsubscribe();
    };
  }, [user]);

  // Update sound preference
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('omni_notification_sound', String(next));
      return next;
    });
  }, []);

  // Update desktop notification preference
  const toggleDesktop = useCallback(() => {
    setDesktopEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('omni_notification_desktop', String(next));
      return next;
    });
  }, []);

  // Request browser desktop notification permission
  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        showToast('Desktop notifications enabled!', 'success');
      } else if (result === 'denied') {
        showToast('Desktop notifications blocked in browser settings', 'info');
      }
      return result;
    } catch (err) {
      console.error('[NotificationContext] Permission request failed:', err);
      return 'denied';
    }
  }, [showToast]);

  const playChime = useCallback(() => {
    if (soundEnabled) {
      playNotificationChime();
    }
  }, [soundEnabled]);

  // Helper to trigger desktop notification
  const sendDesktopNotification = useCallback(
    (title: string, body: string, link?: string) => {
      if (
        !desktopEnabled ||
        typeof window === 'undefined' ||
        !('Notification' in window) ||
        Notification.permission !== 'granted'
      ) {
        return;
      }

      try {
        const notif = new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: `omni-${Date.now()}`,
        });

        notif.onclick = () => {
          window.focus();
          if (link) {
            window.location.href = link;
          }
          notif.close();
        };
      } catch (err) {
        console.debug('[NotificationContext] Desktop notification failed:', err);
      }
    },
    [desktopEnabled]
  );

  // Add in-app notification
  const addNotification = useCallback(
    (item: {
      type: NotificationType;
      title: string;
      body: string;
      link?: string;
      channelType?: string;
      meta?: Record<string, any>;
    }) => {
      const newNotif: AppNotification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        type: item.type,
        title: item.title,
        body: item.body,
        read: false,
        createdAt: new Date().toISOString(),
        link: item.link,
        channelType: item.channelType,
        meta: item.meta,
      };

      setNotifications((prev) => [newNotif, ...prev.slice(0, 49)]);

      // Trigger audio & desktop alerts
      playChime();
      sendDesktopNotification(item.title, item.body, item.link);
    },
    [playChime, sendDesktopNotification]
  );

  // Mark specific notification as read
  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications(() => []);
  }, [setNotifications]);

  // Delete one notification
  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Compute unread count
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Real-time Event Subscriptions across the entire application
  useEffect(() => {
    if (!user) return;

    // 1. Incoming Message Handler
    const unbindNewMsg = realtimeClient.on<Message>('message:new', (evt) => {
      const msg = evt.data;
      if (!msg) return;

      const direction = msg.direction || (msg as any).senderType;
      // Alert only for messages from customers. Bot replies have no sender user either, so the sender
      // alone cannot tell them apart from a customer; the direction can.
      if (direction === 'inbound') {
        const convId = msg.conversationId || (msg as any).conversation_id;
        const previewText = msg.text || (msg.type !== 'text' ? `Sent an attachment (${msg.type})` : 'New incoming message');

        addNotification({
          type: 'message',
          title: 'New Customer Message',
          body: previewText,
          link: convId ? `/inbox?id=${convId}` : '/inbox',
          meta: { conversationId: convId, messageId: msg.id },
        });
      }
    });

    // 2. Conversation Assignment Handler
    const unbindAssigned = realtimeClient.on<{ conversationId: string; assignedAgentUserId: string }>(
      'conversation:assigned',
      (evt) => {
        const data = evt.data;
        if (data?.assignedAgentUserId === user.id || data?.assignedAgentUserId === (user as any).userId) {
          addNotification({
            type: 'conversation',
            title: 'Conversation Assigned',
            body: 'You have been assigned a new customer conversation.',
            link: data.conversationId ? `/inbox?id=${data.conversationId}` : '/inbox',
            meta: { conversationId: data.conversationId },
          });
        }
      }
    );

    // 2b. Human hand-off: a flow handed a chat to people. The server already targets the right agents
    // (the assignee, else the team), so viewers are the only ones to filter out here.
    const unbindHandoff = realtimeClient.on<HandoffEvent>('conversation:handoff', (evt) => {
      const data = evt.data;
      if (!data?.conversationId || user.role === 'viewer') return;

      const who = data.contactName || 'A customer';
      const isUrgent = data.priority === 'urgent' || data.priority === 'high';
      const assignedToMe =
        !!data.assignedAgentUserId &&
        (data.assignedAgentUserId === user.id || data.assignedAgentUserId === (user as any).userId);
      addNotification({
        type: 'conversation',
        title: assignedToMe
          ? 'Chat assigned to you'
          : isUrgent
            ? `${data.priority === 'urgent' ? 'Urgent' : 'High priority'}: needs a human`
            : 'Needs a human',
        body: data.reason ? `${who}: ${data.reason}` : `${who} was handed off to your team.`,
        link: `/inbox?id=${data.conversationId}`,
        meta: { conversationId: data.conversationId, priority: data.priority },
      });
    });

    // 3. Conversation Status Handler
    const unbindStatus = realtimeClient.on<{ conversationId: string; status: string; changedByUserId?: string }>(
      'conversation:status',
      (evt) => {
        const data = evt.data;
        // Reopening from the inbox is the user's own action; only a customer-triggered reopen is news.
        if (data?.changedByUserId && (data.changedByUserId === user.id || data.changedByUserId === (user as any).userId)) {
          return;
        }
        if (data?.status === 'open') {
          addNotification({
            type: 'conversation',
            title: 'Conversation Reopened',
            body: 'A customer conversation has been reopened.',
            link: data.conversationId ? `/inbox?id=${data.conversationId}` : '/inbox',
            meta: { conversationId: data.conversationId },
          });
        }
      }
    );

    // 4. WhatsApp number or template got worse (plan/024). Owners and admins get the email too, so they get the bell.
    const onHealthAlert = (title: string) => (evt: { data?: WhatsAppHealthAlert }) => {
      const alert = evt.data;
      if (!alert?.changes?.length || (user.role !== 'owner' && user.role !== 'admin')) return;
      addNotification({
        type: 'channel',
        title,
        body: alert.changes.map((change) => change.summary).join('\n'),
        link: '/channels',
        meta: { channelId: alert.channelId },
      });
    };
    const unbindChannelHealth = realtimeClient.on<WhatsAppHealthAlert>(
      'channel:health',
      onHealthAlert('WhatsApp number needs attention')
    );
    const unbindTemplateHealth = realtimeClient.on<WhatsAppHealthAlert>(
      'template:health',
      onHealthAlert('WhatsApp template needs attention')
    );

    return () => {
      unbindNewMsg();
      unbindAssigned();
      unbindHandoff();
      unbindStatus();
      unbindChannelHealth();
      unbindTemplateHealth();
    };
  }, [user, addNotification]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        soundEnabled,
        desktopEnabled,
        permission,
        wsStatus,
        isDropdownOpen,
        setIsDropdownOpen,
        markAsRead,
        markAllAsRead,
        clearAll,
        deleteNotification,
        toggleSound,
        toggleDesktop,
        requestPermission,
        playChime,
        addNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
