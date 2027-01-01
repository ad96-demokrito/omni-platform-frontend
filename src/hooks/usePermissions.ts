import { useAuth } from '../context/AuthContext';

export interface Permissions {
  /** Owners and admins: channels, flows, campaigns, webhooks. */
  canManage: boolean;
  /** Everyone but viewers: contacts, deals, products, orders, replies. */
  canWork: boolean;
}

/** Hides what the server would refuse. The server checks the role again on every request. */
export function usePermissions(): Permissions {
  const role = useAuth().user?.role;
  const canManage = role === 'owner' || role === 'admin';
  return { canManage, canWork: canManage || role === 'agent' };
}
