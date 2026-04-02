/**
 * 第3层：服务层 - JSON-RPC
 *
 * 核心职责：
 * - JSON-RPC 2.0 客户端和服务端
 * - 方法注册和调用
 */

interface JsonRpcRequest {
  jsonrpc: '2.0';
  method: string;
  params?: any[] | Record<string, any>;
  id: number | string;
}

interface JsonRpcResponse {
  jsonrpc: '2.0';
  result?: any;
  error?: { code: number; message: string };
  id: number | string;
}

type RpcMethod = (...args: any[]) => Promise<any>;
type Transport = (request: JsonRpcRequest) => Promise<JsonRpcResponse>;

export class JsonRpcServer {
  private methods = new Map<string, RpcMethod>();

  register(name: string, method: RpcMethod): void {
    this.methods.set(name, method);
  }

  async handle(request: JsonRpcRequest): Promise<JsonRpcResponse> {
    const method = this.methods.get(request.method);

    if (!method) {
      return {
        jsonrpc: '2.0',
        error: { code: -32601, message: `Method '${request.method}' not found` },
        id: request.id,
      };
    }

    try {
      const params = Array.isArray(request.params)
        ? request.params
        : request.params
        ? [request.params]
        : [];

      const result = await method(...params);

      return {
        jsonrpc: '2.0',
        result,
        id: request.id,
      };
    } catch (error: any) {
      return {
        jsonrpc: '2.0',
        error: { code: -32000, message: error.message },
        id: request.id,
      };
    }
  }
}

export class JsonRpcClient {
  private nextId = 1;

  constructor(private transport: Transport) {}

  async call(method: string, params?: any[] | Record<string, any>): Promise<any> {
    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id: this.nextId++,
    };

    const response = await this.transport(request);

    if (response.error) {
      throw new Error(response.error.message);
    }

    return response.result;
  }
}
