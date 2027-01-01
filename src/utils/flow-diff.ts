import type { FlowDefinition, FlowNode, FlowNodeType } from '../types';

/** What happened to a step between the live version and the draft. */
export type NodeChangeKind = 'added' | 'removed' | 'edited' | 'moved';

export interface FieldChange {
  /** Human label, for example "Message text" or "Next step". */
  label: string;
  before: string;
  after: string;
}

export interface NodeChange {
  nodeId: string;
  nodeType: FlowNodeType;
  /** Step name for display, for example `Message "Welcome to..."`. */
  title: string;
  kind: NodeChangeKind;
  /** Only filled for `edited`. */
  fields: FieldChange[];
}

export interface FlowDiff {
  changes: NodeChange[];
  entryChange: { before: string; after: string } | null;
  counts: Record<NodeChangeKind, number>;
  /** True when anything at all differs, including only moving boxes around the canvas. */
  hasChanges: boolean;
  /** True when the only differences are box positions (no step content or connection changed). */
  layoutOnly: boolean;
}

const TYPE_LABELS: Record<FlowNodeType, string> = {
  message: 'Message',
  input: 'Input',
  condition: 'Condition',
  action: 'Webhook',
  template: 'WhatsApp template',
  wait: 'Wait',
  ai_agent: 'AI agent',
  intent_router: 'Intent router',
  handoff: 'Hand-off',
  end: 'End',
};

const FIELD_LABELS: Record<string, string> = {
  type: 'Step type',
  text: 'Message text',
  prompt: 'Question',
  saveAs: 'Save answer as',
  variable: 'Variable checked',
  branches: 'Branches',
  default: 'Default next step',
  next: 'Next step',
  onDelivered: 'When delivered',
  onFailed: 'When failed',
  onSuccess: 'On success',
  onFailure: 'On failure',
  onFallback: 'On fallback',
  action: 'Action',
  url: 'Webhook URL',
  templateName: 'Template',
  language: 'Language',
  useTemplateSetup: "Uses the template's values",
  templateParams: 'Template variables',
  headerType: 'Header type',
  headerValue: 'Header value',
  mediaStorageKey: 'Header media',
  filename: 'File name',
  buttonParams: 'Button values',
  carouselCards: 'Carousel cards',
  buttons: 'Buttons',
  waitForDelivery: 'Wait for delivery',
  retryConfig: 'Retry settings',
  duration: 'Wait duration',
  durationUnit: 'Wait unit',
  knowledgeBaseId: 'Knowledge base',
  queryVariable: 'Question variable',
  saveResponseAs: 'Save AI answer as',
  sendImmediately: 'Send answer immediately',
  fallbackThreshold: 'Fallback threshold',
  inputVariable: 'Input variable',
  saveIntentAs: 'Save intent as',
  saveSentimentAs: 'Save sentiment as',
  teamId: 'Team',
  agentUserId: 'Agent',
  assignMode: 'Assignment',
  customerMessage: 'Message to customer',
  reason: 'Reason',
  priority: 'Priority',
  timeoutMinutes: 'Timeout (minutes)',
  timeoutMessage: 'Timeout message',
  ports: 'Ports',
};

/** Keys that are layout or identity, not behaviour. */
const IGNORED_KEYS = new Set(['id', 'position']);
const MAX_VALUE_LENGTH = 140;
const POSITION_TOLERANCE = 1;

function truncate(text: string): string {
  return text.length > MAX_VALUE_LENGTH ? `${text.slice(0, MAX_VALUE_LENGTH)}…` : text;
}

function labelFor(key: string): string {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  const spaced = key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function target(next: unknown): string {
  return typeof next === 'string' && next ? next : 'nothing';
}

function describeBranch(item: Record<string, unknown>): string {
  if ('equals' in item) return `"${String(item.equals)}" → ${target(item.next)}`;
  if ('intent' in item) return `"${String(item.intent)}" → ${target(item.next)}`;
  if ('buttonText' in item) return `"${String(item.buttonText)}" → ${target(item.next)}`;
  return JSON.stringify(item);
}

function describeValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return '(empty)';
  if (typeof value === 'string') return truncate(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '(none)';
    const parts = value.map((item) =>
      item && typeof item === 'object'
        ? describeBranch(item as Record<string, unknown>)
        : String(item)
    );
    return truncate(parts.join('; '));
  }
  return truncate(JSON.stringify(value));
}

function stableStringify(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(',')}}`;
}

/** Empty values are all "nothing": '' / undefined / null / [] must not show up as a change. */
function isBlank(value: unknown): boolean {
  return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
}

function nodeTitle(node: FlowNode): string {
  const record = node as unknown as Record<string, unknown>;
  const preview = [record.text, record.prompt, record.templateName, record.variable, record.url].find(
    (candidate): candidate is string => typeof candidate === 'string' && candidate.length > 0
  );
  const label = TYPE_LABELS[node.type] ?? node.type;
  return preview ? `${label} "${truncate(preview).slice(0, 40)}"` : `${label} (${node.id})`;
}

function moved(a: FlowNode, b: FlowNode): boolean {
  if (!a.position || !b.position) return false;
  return (
    Math.abs(a.position.x - b.position.x) > POSITION_TOLERANCE ||
    Math.abs(a.position.y - b.position.y) > POSITION_TOLERANCE
  );
}

function fieldChanges(before: FlowNode, after: FlowNode): FieldChange[] {
  const a = before as unknown as Record<string, unknown>;
  const b = after as unknown as Record<string, unknown>;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const changes: FieldChange[] = [];
  keys.forEach((key) => {
    if (IGNORED_KEYS.has(key)) return;
    const left = a[key];
    const right = b[key];
    if (isBlank(left) && isBlank(right)) return;
    if (stableStringify(left) === stableStringify(right)) return;
    changes.push({ label: labelFor(key), before: describeValue(left), after: describeValue(right) });
  });
  return changes;
}

const KIND_ORDER: Record<NodeChangeKind, number> = { added: 0, edited: 1, removed: 2, moved: 3 };

/**
 * Compares the live graph with the draft step by step (steps are matched by id).
 * `live` is null for a flow that has never been published, so every step counts as added.
 */
export function diffFlowDefinitions(live: FlowDefinition | null, draft: FlowDefinition): FlowDiff {
  const liveNodes = new Map<string, FlowNode>((live?.nodes ?? []).map((node) => [node.id, node]));
  const draftNodes = new Map<string, FlowNode>(draft.nodes.map((node) => [node.id, node]));
  const changes: NodeChange[] = [];

  draftNodes.forEach((node, id) => {
    const previous = liveNodes.get(id);
    if (!previous) {
      changes.push({ nodeId: id, nodeType: node.type, title: nodeTitle(node), kind: 'added', fields: [] });
      return;
    }
    const fields = fieldChanges(previous, node);
    if (fields.length > 0) {
      changes.push({ nodeId: id, nodeType: node.type, title: nodeTitle(node), kind: 'edited', fields });
    } else if (moved(previous, node)) {
      changes.push({ nodeId: id, nodeType: node.type, title: nodeTitle(node), kind: 'moved', fields: [] });
    }
  });
  liveNodes.forEach((node, id) => {
    if (!draftNodes.has(id)) {
      changes.push({ nodeId: id, nodeType: node.type, title: nodeTitle(node), kind: 'removed', fields: [] });
    }
  });
  changes.sort((x, y) => KIND_ORDER[x.kind] - KIND_ORDER[y.kind]);

  const liveEntry = live?.entryNodeId ?? '';
  const entryChange =
    liveEntry !== draft.entryNodeId ? { before: liveEntry || '(none)', after: draft.entryNodeId || '(none)' } : null;

  const counts: Record<NodeChangeKind, number> = { added: 0, removed: 0, edited: 0, moved: 0 };
  changes.forEach((change) => {
    counts[change.kind] += 1;
  });
  const contentChanged = counts.added + counts.removed + counts.edited > 0 || entryChange !== null;

  return {
    changes,
    entryChange,
    counts,
    hasChanges: contentChanged || counts.moved > 0,
    layoutOnly: !contentChanged && counts.moved > 0,
  };
}

/** Step ids to flag on the canvas: new steps and steps whose content changed. */
export function changedNodeBadges(diff: FlowDiff): Map<string, 'new' | 'edited'> {
  const badges = new Map<string, 'new' | 'edited'>();
  diff.changes.forEach((change) => {
    if (change.kind === 'added') badges.set(change.nodeId, 'new');
    else if (change.kind === 'edited') badges.set(change.nodeId, 'edited');
  });
  return badges;
}
