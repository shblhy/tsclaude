let globalId = 0;

export class JsonRpcMessageBuilder {
  private nextId = 1;

  buildRequest(method: string, params: unknown): { jsonrpc: '2.0'; method: string; params: unknown; id: number } {
    return { jsonrpc: '2.0', method, params, id: this.nextId++ };
  }

  buildResponse(id: number | string, result: unknown): { jsonrpc: '2.0'; id: number | string; result: unknown } {
    return { jsonrpc: '2.0', id, result };
  }

  buildError(id: number | string, code: number, message: string): { jsonrpc: '2.0'; id: number | string; error: { code: number; message: string } } {
    return { jsonrpc: '2.0', id, error: { code, message } };
  }

  isRequest(msg: Record<string, unknown>): boolean {
    return typeof msg.method === 'string';
  }

  parseId(msg: Record<string, unknown>): number | string | null {
    if ('id' in msg && msg.id !== undefined && msg.id !== null) {
      return msg.id as number | string;
    }
    return null;
  }
}
