import type { Edge } from 'reactflow';
import type { FlowNode } from '../types';

/**
 * The node with its next steps taken from the lines on the canvas. The lines are what the person sees, so a port
 * without a line leads nowhere, whatever the node held before.
 */
export function withLines(node: FlowNode, edges: Edge[]): FlowNode {
  const lines = edges.filter((edge) => edge.source === node.id);
  const target = (port: string): string | undefined => lines.find((line) => line.sourceHandle === port)?.target;

  switch (node.type) {
    case 'message':
      return { ...node, next: target('continue'), onDelivered: target('delivered'), onFailed: target('failed') };
    case 'template':
      return {
        ...node,
        next: target('continue'),
        onDelivered: target('delivered'),
        onFailed: target('failed'),
        buttons: node.buttons?.map((button, i) => ({ ...button, next: target(`btn_${i}`) ?? '' })),
      };
    case 'condition':
      return {
        ...node,
        branches: node.branches?.map((branch, i) => ({ ...branch, next: target(`branch_${i}`) ?? '' })),
        default: target('default'),
      };
    case 'ai_agent':
      return { ...node, next: target('continue'), onFallback: target('fallback') };
    case 'intent_router':
      return {
        ...node,
        branches: node.branches?.map((branch, i) => ({ ...branch, next: target(`intent_${i}`) ?? '' })),
        default: target('default'),
      };
    case 'wait':
    case 'input':
    case 'action':
      return { ...node, next: target('continue') ?? lines.find((line) => !line.sourceHandle)?.target };
    default:
      return node;
  }
}
