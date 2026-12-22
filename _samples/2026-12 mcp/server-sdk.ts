/**
 * 生产环境 SDK 写法对照示例 —— 仅供阅读, 不参与 build/smoke 流程。
 *
 * 本目录的 node_modules 装不进 @modelcontextprotocol/sdk(网络受限),
 * 因此这个文件不进 build.mjs 的编译范围, 也不能直接运行; 它展示的是
 * "能装依赖的正常环境"下, server.ts 里同款工具(echo + http_get)的标准写法。
 *
 * 对照要点:
 *   - 协议细节(分帧 / id 关联 / 版本协商 / 错误码)全部交给 SDK;
 *   - 入参用 zod 定义, SDK 真校验并自动生成 JSON Schema 给模型看;
 *   - HTTP 探测用 fetch + AbortSignal.timeout, 是手写版 http.request
 *     的现代等价物(生产环境不需要零依赖约束);
 *   - stdio 传输用 StdioServerTransport; 对应 server.ts --http 模式的
 *     写法是 StreamableHTTPServerTransport(配 express), 见文末注释。
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

/** GET 探测; 永远 resolve —— 与手写版相同的 isError 语义。 */
async function httpGet(rawUrl: string): Promise<Record<string, unknown>> {
  try {
    const started = Date.now();
    const res = await fetch(rawUrl, { signal: AbortSignal.timeout(8000) });
    await res.arrayBuffer(); // 排空 body, 释放连接
    return {
      tool: 'http_get',
      url: rawUrl,
      connected: true,
      statusCode: res.status,
      elapsedMs: Date.now() - started,
    };
  } catch (e) {
    return {
      tool: 'http_get',
      url: rawUrl,
      connected: false,
      error: String((e as Error)?.message || e),
    };
  }
}

const server = new McpServer({ name: 'mcp-demo', version: '1.0.0' });

// inputSchema 用 zod 定义: SDK 校验入参、自动生成 JSON Schema 给模型,
// handler 的入参类型随之推导 —— 手写版里这两件事都靠人工保证。
server.registerTool(
  'echo',
  {
    description: 'Echo the message back. Verifies the MCP pipeline works.',
    inputSchema: { message: z.string().describe('Text to echo back.') },
  },
  async ({ message }) => ({
    content: [{ type: 'text', text: JSON.stringify({ tool: 'echo', message }, null, 2) }],
  }),
);

server.registerTool(
  'http_get',
  {
    description:
      'HTTP GET a URL and report { connected, statusCode, elapsedMs } on success, ' +
      'or { connected: false, error } on failure. Use it to probe reachability of an ' +
      'external service from where this MCP server runs.',
    inputSchema: { url: z.string().url().describe('Absolute http(s) URL.') },
  },
  async ({ url }) => ({
    content: [{ type: 'text', text: JSON.stringify(await httpGet(url), null, 2) }],
  }),
);

// stdio 传输: agent 把本文件产物当子进程拉起 —— 对应手写版的默认模式。
await server.connect(new StdioServerTransport());

// HTTP 传输(streamable HTTP)的写法, 对应手写版的 --http 模式:
//   import express from 'express';
//   import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
//
//   const app = express();
//   app.use(express.json());
//   app.post('/mcp', async (req, res) => {
//     // 每连接一个 transport 实例(有状态会话); 无状态部署则每请求新建。
//     const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
//     res.on('close', () => transport.close());
//     await server.connect(transport); // 无状态形态: 每请求 connect 新 transport
//     await transport.handleRequest(req, res);
//   });
//   app.listen(3100, '127.0.0.1');
