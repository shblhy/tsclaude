type OutboundMessage =
  | { type: 'capabilities'; tools: string[]; platform: string; cwd: string; version: string }
  | { type: 'assistant_message'; content: string; sessionId: string }
  | { type: 'tool_use'; toolName: string; input: unknown; toolUseId: string }
  | { type: 'tool_result'; result: string; toolUseId: string; isError: boolean }
  | { type: 'permission_request'; toolName: string; description: string; toolUseId: string }
  | { type: 'query_complete'; sessionId: string }
  | { type: 'error'; message: string; sessionId: string }
  | { type: 'pong' };

type InboundMessage =
  | { type: 'query'; prompt: string; sessionId: string }
  | { type: 'tool_approval'; approved: boolean; toolUseId: string }
  | { type: 'interrupt'; sessionId: string }
  | { type: 'ping' };

const VALID_INBOUND_TYPES = new Set(['query', 'tool_approval', 'interrupt', 'ping']);

export const BridgeMessageProtocol = {
  encodeOutbound(msg: OutboundMessage): string {
    return JSON.stringify(msg);
  },

  decodeInbound(raw: string): InboundMessage {
    return JSON.parse(raw) as InboundMessage;
  },

  isValidInbound(msg: unknown): boolean {
    if (typeof msg !== 'object' || msg === null) return false;
    const type = (msg as Record<string, unknown>).type;
    return typeof type === 'string' && VALID_INBOUND_TYPES.has(type);
  },

  getMessageType(msg: unknown): string | null {
    if (typeof msg !== 'object' || msg === null) return null;
    const type = (msg as Record<string, unknown>).type;
    return typeof type === 'string' ? type : null;
  },
};
