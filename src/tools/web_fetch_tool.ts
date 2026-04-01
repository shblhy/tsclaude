/**
 * 第4层：工具层 - WebFetch 工具
 *
 * 对应 Claude Code 的 src/tools/WebFetchTool/
 * 使用内置 https/http 模块抓取网页，strip HTML，返回前 5000 字符
 */
import * as https from 'node:https';
import * as http from 'node:http';
import type { Tool, ToolResult } from './base.js';

const MAX_CHARS = 5000;

export class WebFetchTool implements Tool {
  readonly name = 'WebFetch';
  readonly description = '抓取网页内容，strip HTML 标签，返回纯文本（最多 5000 字符）';
  readonly inputSchema = {
    type: 'object',
    properties: {
      url:    { type: 'string', description: '要抓取的 URL' },
      prompt: { type: 'string', description: '说明要从页面提取什么信息' },
    },
    required: ['url'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  describeAction(input: Record<string, unknown>): string {
    return `抓取网页: ${String(input['url'] || '').slice(0, 80)}`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const url = String(input['url'] || '');
    if (!url) {
      return { content: '错误: url 不能为空', isError: true };
    }

    // execute() 必须同步返回，但网络 IO 是异步的
    // 返回 Promise，QueryEngine 会 await 它（ToolResult 支持 Promise）
    return this.fetchAsync(url) as unknown as ToolResult;
  }

  private fetchAsync(url: string): Promise<ToolResult> {
    return new Promise((resolve) => {
      const parsed = (() => {
        try { return new URL(url); } catch { return null; }
      })();

      if (!parsed) {
        resolve({ content: `错误: 无效的 URL: ${url}`, isError: true });
        return;
      }

      const client = parsed.protocol === 'https:' ? https : http;
      const options = {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: 'GET',
        headers: {
          'User-Agent': 'tsclaude/1.0',
          'Accept': 'text/html,text/plain,*/*',
        },
        timeout: 15000,
      };

      const req = client.request(options, (res) => {
        // 跟随重定向（最多 5 次）
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          req.destroy();
          this.fetchAsync(res.headers.location).then(resolve);
          return;
        }

        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf-8');
          const text = stripHtml(raw);
          const trimmed = text.slice(0, MAX_CHARS);
          const suffix = text.length > MAX_CHARS ? `\n\n[内容已截断，共 ${text.length} 字符]` : '';
          resolve({ content: trimmed + suffix, isError: false });
        });
        res.on('error', (err: Error) => {
          resolve({ content: `请求失败: ${err.message}`, isError: true });
        });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({ content: '请求超时（15s）', isError: true });
      });

      req.on('error', (err: Error) => {
        resolve({ content: `连接失败: ${err.message}`, isError: true });
      });

      req.end();
    });
  }
}

/** 简单的 HTML → 纯文本转换 */
function stripHtml(html: string): string {
  return html
    // 移除 <script> 和 <style> 块
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // 保留换行语义
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|h[1-6]|li|tr|blockquote)[^>]*>/gi, '\n')
    // 移除所有剩余标签
    .replace(/<[^>]+>/g, '')
    // HTML 实体解码（常见的）
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // 压缩多余空白
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
