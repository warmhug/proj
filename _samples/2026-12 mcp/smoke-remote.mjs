/**
 * HTTP 冒烟: 以沙箱形态源码(`node -e <source>`)+ `--http` 参数拉起 server,
 * 在随机 loopback 端口跑与 smoke-local 相同的 MCP 握手(传输层换成 HTTP)。
 * 顺带验证两件事: 源码字符串形态可执行, 以及 --http 的参数选择路径。
 * 全程离线: http_get 默认探测 server 自身(GET / 回 405 —— 任何状态码都证
 * 明可达)。并断言 loopback 绑定(127.0.0.1)。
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

// 注意 `--` 分隔符: 不加的话 node 会把 --http 当成自己的选项而报
// "bad option"(与 bash 传参的坑同源)。
const child = spawn('node', ['-e', SERVER_SOURCE, '--', '--http'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});

// --- 等待监听日志行 --------------------------------------------------------
let port = 0;
let host = '';
await new Promise((resolve, reject) => {
  const timer = setTimeout(
    () => reject(new Error('timeout waiting for server to listen')),
    10000,
  );
  child.stdout.on('data', (d) => {
    const m = /listening host=(\S+) port=(\d+)/.exec(d.toString());
    if (m) {
      host = m[1];
      port = Number(m[2]);
      clearTimeout(timer);
      resolve();
    }
  });
  child.on('exit', (code) => {
    clearTimeout(timer);
    reject(new Error(`server exited early: code=${code}`));
  });
});

// --- 极简 HTTP MCP client --------------------------------------------------
const base = `http://${host}:${port}/mcp`;
const call = async (frame) => {
  const res = await fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(frame),
  });
  // 202 Accepted(notification)无 body —— 不能盲目 JSON.parse。
  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { raw: text };
    }
  }
  return { status: res.status, body };
};

let failed = false;
const check = (cond, label) => {
  console.log(`  [${cond ? 'ok' : 'FAIL'}] ${label}`);
  if (!cond) failed = true;
};
const toolBody = (r) => JSON.parse(r.body.result.content[0].text);

try {
  await main();
} finally {
  // 无论成败都带走子进程 —— 冒烟崩了不能泄漏 server
  // (它继承的 stdio 管道还会挂住父进程的输出)。
  child.kill();
}

async function main() {
// --- 握手 ------------------------------------------------------------------
console.log(`== smoke-remote: streamable-HTTP MCP (${base}) ==`);
check(host === '127.0.0.1', `server bound to loopback (host=${host})`);

const init = await call({
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'smoke', version: '0.0.0' } },
});
check(
  init.body?.result?.serverInfo?.name === 'mcp-demo' && init.status === 200,
  `initialize -> serverInfo ${init.body?.result?.serverInfo?.name}`,
);

const notif = await call({ jsonrpc: '2.0', method: 'notifications/initialized' });
check(notif.status === 202, 'notifications/initialized -> 202 Accepted');

const tools = await call({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
const names = (tools.body?.result?.tools || []).map((t) => t.name);
check(names.includes('echo') && names.includes('http_get'), `tools/list -> ${names.join(', ')}`);

const echo = await call({
  jsonrpc: '2.0',
  id: 3,
  method: 'tools/call',
  params: { name: 'echo', arguments: { message: 'hello mcp' } },
});
check(toolBody(echo).message === 'hello mcp', 'tools/call echo -> round trip');

const probe = await call({
  jsonrpc: '2.0',
  id: 4,
  method: 'tools/call',
  params: { name: 'http_get', arguments: { url: `http://${host}:${port}/` } },
});
const probeBody = toolBody(probe);
console.log(`  http_get ${host}:${port}/ -> ${JSON.stringify(probeBody)}`);
check(
  probeBody.connected === true && probeBody.statusCode === 405,
  'tools/call http_get -> self-probe (405 still proves reachability)',
);
}

if (failed) {
  console.error('SMOKE FAILED');
  process.exit(1);
}
console.log('SMOKE OK');
