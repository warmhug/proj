/**
 * 零依赖 MCP server —— 一个文件, 两种传输(方法面完全相同):
 *
 *   默认          stdio, 按行 JSON-RPC —— agent 拉起的子进程
 *   --http 参数   streamable HTTP(POST /mcp)—— agent 经网络拨出
 *
 * 背景: 托管 agent 沙箱只接受 `node -e "<source>"`, 且沙箱内只有裸 Node
 * 运行时(无 npm、无 SDK), 因此只用核心模块手写 MCP 方法面:
 *   initialize / notifications/initialized / ping / tools/list / tools/call
 *
 * 默认必须是 stdio: 平台不保证把注入的 env/args 转发给 local MCP 进程。
 *
 * isError 语义: 探测失败(超时/拒连)是"成功的调用"(可达性就是被问的问题);
 * 只有工具级失败(未知工具、坏参数)才置 isError。背景与踩坑详见 README.md。
 */
import http from 'http';
import https from 'https';
import { URL } from 'url';
import { randomUUID } from 'crypto';

/** initialize 时通告的 MCP 协议版本。 */
const PROTOCOL_VERSION = '2024-11-05';

/** 单帧大小上限, 防超长输入。 */
const MAX_LINE_BYTES = 4 * 1024 * 1024;

const HTTP_TIMEOUT_MS = 8000;

/** 日志里区分并发实例。 */
const INSTANCE_ID = randomUUID();

interface JsonRpcRequest {
  jsonrpc?: '2.0';
  id?: number | string | null;
  method?: string;
  params?: Record<string, unknown>;
}

/** 响应信封: result 与 error 互斥; notification(无 id)返回 undefined。 */
type Envelope = { result?: unknown; error?: { code: number; message: string } };

const TOOLS = [
  {
    name: 'echo',
    description: 'Echo the message back. Verifies the MCP pipeline works.',
    inputSchema: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Text to echo back.' },
      },
      required: ['message'],
    },
  },
  {
    name: 'http_get',
    description:
      'HTTP GET a URL and report { connected, statusCode, elapsedMs } on success, ' +
      'or { connected: false, errorCode, error } on failure. Use it to probe ' +
      'reachability of an external service from where this MCP server runs — ' +
      'any HTTP status code proves TCP+HTTP reachability.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Absolute http(s) URL.' },
      },
      required: ['url'],
    },
  },
];

function log(message: string): void {
  // stdio 模式下 stdout 是协议信道, 日志必须走 stderr; http 模式不冲突, 统一走 stderr。
  process.stderr.write(`[mcp-demo:${INSTANCE_ID.slice(0, 8)}] ${message}\n`);
}

/** 零依赖 GET 探测; 永远 resolve, 不 reject。 */
function httpGet(rawUrl: string): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      resolve({ tool: 'http_get', error: `invalid url: ${rawUrl}` });
      return;
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      resolve({ tool: 'http_get', error: 'only http(s) urls are supported' });
      return;
    }

    const started = Date.now();
    const client = url.protocol === 'https:' ? https : http;
    const req = client.request(
      url,
      { method: 'GET', timeout: HTTP_TIMEOUT_MS },
      (res) => {
        res.resume(); // 排空 body, 释放 socket 后再 resolve
        res.on('end', () =>
          resolve({
            tool: 'http_get',
            url: rawUrl,
            connected: true,
            statusCode: res.statusCode,
            elapsedMs: Date.now() - started,
          }),
        );
      },
    );
    req.on('timeout', () => req.destroy(new Error(`timeout after ${HTTP_TIMEOUT_MS}ms`)));
    req.on('error', (e: NodeJS.ErrnoException) =>
      resolve({
        tool: 'http_get',
        url: rawUrl,
        connected: false,
        errorCode: e.code,
        error: String(e.message || e),
        elapsedMs: Date.now() - started,
      }),
    );
    req.end();
  });
}

async function callTool(name: string, args: Record<string, unknown>): Promise<Record<string, unknown>> {
  if (name === 'echo') {
    return { tool: 'echo', message: String(args.message ?? '') };
  }
  if (name === 'http_get') {
    return httpGet(String(args.url ?? ''));
  }
  throw new Error(`unknown tool: ${name}`);
}

/**
 * 共享方法面: 处理一帧, 返回响应信封(不含 jsonrpc/id —— 由各传输层包装)。
 * notification(无 id 或 notifications/*)返回 undefined, 由传输层各自处理。
 */
async function dispatch(message: JsonRpcRequest): Promise<Envelope | undefined> {
  const { method, params } = message;

  switch (method) {
    case 'initialize':
      return {
        result: {
          protocolVersion: (params?.protocolVersion as string) || PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'mcp-demo', version: '1.0.0', instanceId: INSTANCE_ID },
        },
      };
    case 'notifications/initialized':
      return undefined; // notification 无 id, 不产生响应
    case 'ping':
      return { result: {} };
    case 'tools/list':
      return { result: { tools: TOOLS } };
    case 'tools/call': {
      const name = String(params?.name ?? '');
      const args = (params?.arguments as Record<string, unknown>) || {};
      try {
        const result = await callTool(name, args);
        return {
          result: {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
            isError: false,
          },
        };
      } catch (e) {
        // 工具级失败按 MCP 惯例回正常响应帧 + isError:true, 协议层本身没失败。
        return {
          result: {
            content: [{ type: 'text', text: JSON.stringify({ error: (e as Error).message }) }],
            isError: true,
          },
        };
      }
    }
    default:
      return { error: { code: -32601, message: `method not found: ${method}` } };
  }
}

// ---------------------------------------------------------------------------
// stdio 传输层
// ---------------------------------------------------------------------------

function send(message: unknown): void {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

/** 在途请求; stdin 提前关闭时排空它们, 不丢响应。 */
const pending = new Set<Promise<void>>();

function startStdio(): void {
  let buffer = '';

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk: string) => {
    buffer += chunk;
    if (buffer.length > MAX_LINE_BYTES && buffer.indexOf('\n') < 0) {
      log(`dropping oversized frame without newline (bytes=${buffer.length})`);
      buffer = '';
      send({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'frame too large' } });
      return;
    }

    let idx: number;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;

      let message: JsonRpcRequest;
      try {
        message = JSON.parse(line) as JsonRpcRequest;
      } catch {
        send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
        continue;
      }

      const task = (async () => {
        const envelope = await dispatch(message);
        if (envelope !== undefined) {
          send({ jsonrpc: '2.0', id: message.id, ...envelope });
        }
      })()
        .catch((e: Error) => {
          log(`handler error: ${e.message}`);
          send({ jsonrpc: '2.0', id: message.id, error: { code: -32603, message: e.message } });
        })
        .finally(() => pending.delete(task));
      pending.add(task);
    }
  });

  process.stdin.on('end', () => {
    // 排空在途请求后再退出, 不丢响应。
    void Promise.allSettled(Array.from(pending)).then(() => process.exit(0));
  });

  log('started (stdio)');
}

// ---------------------------------------------------------------------------
// streamable-HTTP 传输层
// ---------------------------------------------------------------------------

function startHttp(): void {
  // demo 默认只绑 loopback; 暴露到之外必须鉴权(设 AUTH_TOKEN 开 Bearer)。
  const HOST = process.env.HOST || '127.0.0.1';
  const PORT = Number(process.env.PORT || 3100);
  const AUTH_TOKEN = process.env.AUTH_TOKEN || '';

  const readBody = (req: http.IncomingMessage): Promise<string> =>
    new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      req.on('data', (c: Buffer) => chunks.push(c));
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      req.on('error', reject);
    });

  const server = http.createServer(async (req, res) => {
    try {
      // 只实现 streamable-HTTP 规范的 POST 一角(无 GET SSE 流、无批
      // 量数组)。GET 回 405 —— 对探测而言任何状态码都证明可达。
      if (req.method !== 'POST' || !(req.url || '').startsWith('/mcp')) {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'POST /mcp only' }));
        return;
      }

      if (AUTH_TOKEN && req.headers.authorization !== `Bearer ${AUTH_TOKEN}`) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'missing or invalid bearer token' }));
        return;
      }

      let frame: JsonRpcRequest;
      try {
        frame = JSON.parse(await readBody(req)) as JsonRpcRequest;
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'invalid json body' }));
        return;
      }

      // notification(无 id): 按规范回 202 Accepted, 无 body。
      if (frame.id === undefined || frame.id === null) {
        res.writeHead(202).end();
        return;
      }

      const envelope = await dispatch(frame);
      if (envelope === undefined) {
        // 带 id 但属于 notification 类方法: 不该发生, 回空 202 兜底。
        res.writeHead(202).end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ jsonrpc: '2.0', id: frame.id, ...envelope }));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String((e as Error)?.message || e) }));
    }
  });

  server.listen(PORT, HOST, () => {
    const addr = server.address();
    // listening 日志走 stdout: 供 smoke/部署脚本从输出解析实际端口。
    console.log(
      `[mcp-demo] listening host=${addr?.address} port=${addr?.port}` +
        (AUTH_TOKEN ? ' (bearer auth ON)' : ' (auth OFF)'),
    );
  });
}

// 默认 stdio; --http 参数切换到 streamable HTTP。
// (平台不保证转发 env/args, 所以不能用环境变量做模式选择;
//  `node -e <source> --http` 形式必须加 `--` 分隔符: node -e <source> -- --http,
//  否则 node 会把 --http 当成自己的选项, 报 "bad option"。)
process.argv.includes('--http') ? startHttp() : startStdio();
