/**
 * stdio 冒烟: 按沙箱形态(`node -e <source>`, 即托管平台拉起 local MCP 的方式)
 * 启动 server, 跑完整 MCP 握手 initialize / tools/list / tools/call(echo+http_get)。
 *
 * http_get 默认探测 http://example.com/, 可换目标: node smoke-local.mjs http://host:port/
 * 注意: connected:false 也算 PASS —— 工具调用本身成功了(见 server.ts 的 isError 语义),
 * 只有关卡级失败才非零退出。
 *
 * 直接加载 build 产物(缺产物会提示先跑 build)—— 冒烟测的永远是构建产物。
 */
import { spawn } from 'child_process';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
let SERVER_SOURCE;
try {
  ({ SERVER_SOURCE } = require('./server.compiled.js'));
} catch {
  console.error('server.compiled.js 不存在 —— 先跑: node build.mjs');
  process.exit(1);
}
if (typeof SERVER_SOURCE !== 'string') {
  console.error('server.compiled.js 缺 SERVER_SOURCE 导出 —— 重新跑: node build.mjs');
  process.exit(1);
}

const proc = spawn('node', ['-e', SERVER_SOURCE]);

// --- 极简 stdio JSON-RPC client -----------------------------------------
const waiters = new Map();
let nextId = 1;
let buf = '';

proc.stdout.on('data', (d) => {
  buf += d.toString();
  let idx;
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    const frame = JSON.parse(line);
    const w = waiters.get(frame.id);
    if (w) {
      waiters.delete(frame.id);
      clearTimeout(w.timer);
      w.resolve(frame);
    }
  }
});
proc.stderr.on('data', (d) => process.stderr.write(`[server] ${d}`));

const notify = (method) =>
  proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method }) + '\n');

const request = (method, params = {}, timeoutMs = 20000) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      waiters.delete(id);
      reject(new Error(`timeout: no response for ${method} (id=${id})`));
    }, timeoutMs);
    waiters.set(id, { resolve, timer });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });

// --- 断言 -------------------------------------------------------------------
let failed = false;
const check = (cond, label) => {
  console.log(`  [${cond ? 'ok' : 'FAIL'}] ${label}`);
  if (!cond) failed = true;
};
const toolBody = (frame) => JSON.parse(frame.result.content[0].text);

// --- 握手 -------------------------------------------------------------------
console.log('== smoke-local: stdio MCP (sandbox form: node -e <source>) ==');

const init = await request('initialize', {
  protocolVersion: '2024-11-05',
  capabilities: {},
  clientInfo: { name: 'smoke', version: '0.0.0' },
});
check(init.result?.serverInfo?.name === 'mcp-demo', `initialize -> serverInfo ${init.result?.serverInfo?.name}`);

notify('notifications/initialized');

const tools = await request('tools/list');
const names = (tools.result?.tools || []).map((t) => t.name);
check(names.includes('echo') && names.includes('http_get'), `tools/list -> ${names.join(', ')}`);

const echo = await request('tools/call', { name: 'echo', arguments: { message: 'hello mcp' } });
check(
  toolBody(echo).message === 'hello mcp' && echo.result.isError !== true,
  'tools/call echo -> round trip',
);

const probeUrl = process.argv[2] || 'http://example.com/';
const probe = await request('tools/call', { name: 'http_get', arguments: { url: probeUrl } });
const probeBody = toolBody(probe);
console.log(`  http_get ${probeUrl} -> ${JSON.stringify(probeBody)}`);
check(
  probe.result.isError !== true && ('connected' in probeBody || 'error' in probeBody),
  'tools/call http_get -> structured probe result',
);

// 关闭 stdin, 顺带验证 pending-drain 退出路径。
proc.stdin.end();
await new Promise((r) => proc.on('exit', r));

if (failed) {
  console.error('SMOKE FAILED');
  process.exit(1);
}
console.log('SMOKE OK');
