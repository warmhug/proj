# 2026-12 mcp — 双传输手写 MCP Demo

从某后端服务与托管 agent 集成的真实场景抽取的通用骨架。演示三件事:

1. **手写零依赖 MCP server**——不依赖任何 SDK,直接实现 MCP 方法面(initialize / tools/list / tools/call / ping);
2. **TS 源码 → esbuild → 字符串 → `node -e` 注入**——平台只收 `node -e "<source>"` 时,源码如何以字符串形态随会话下发;
3. **local vs remote 两种注册拓扑**——同一个 server,stdio(随 agent 拉起子进程)与 streamable HTTP(agent 主动拨出)只差一个 `--http` 参数,以及各自的网络前提与鉴权含义。

自带两个工具:`echo`(验证管道)与 `http_get`(从 MCP server 所在位置探测外部 URL 可达性——这正是当时排查沙箱 egress 白名单用的探针:任何 HTTP 状态码(401/403/405)都证明 TCP+HTTP 可达,超时才是不可达)。

## 文件一览

| 文件 | 作用 |
|---|---|
| `server.ts` | 零依赖 MCP server(共享方法面 + stdio / http 两个传输适配器) |
| `build.mjs` | esbuild 编译,产出下方两个产物(同一 transform,保证等价) |
| `server.build.js` | 产物 1:普通可执行文件,本地 agent 用文件路径挂载 |
| `server.compiled.js` | 产物 2:`exports.SERVER_SOURCE = "..."`,沙箱 `node -e` 形态 |
| `smoke-local.mjs` | stdio 全链路冒烟(按沙箱形态 `node -e <source>` 启动) |
| `smoke-remote.mjs` | HTTP 全链路冒烟(`node -e <source> --http`,临时端口、自探测、全离线) |
| `server-sdk.ts` | 生产环境 SDK 写法对照示例(不进构建流程,仅供阅读) |

## 快速开始

```bash
npm install            # 或直接使用已带 esbuild 的 node_modules
node build.mjs         # 生成 server.build.js + server.compiled.js
node smoke-local.mjs   # stdio 冒烟;可换探测目标: node smoke-local.mjs http://your-host:port/
node smoke-remote.mjs # HTTP 冒烟(自起临时端口 server,结束后自动清理)
```

直接运行 server:

```bash
node server.build.js            # stdio 模式(agent 子进程形态)
node server.build.js --http     # HTTP 模式,默认 http://127.0.0.1:3100/mcp
AUTH_TOKEN=secret node server.build.js --http   # 开 Bearer 鉴权
HOST=0.0.0.0 PORT=8080 ...     # 换绑定地址(仅 http 模式读 HOST/PORT/AUTH_TOKEN)
```

## 在 agent 里使用

注册片段按需合并进对应配置文件(以 opencode 为例,其他 agent 的配置字段名类似,按需映射)。**local** = agent 把 server 当子进程拉起(stdio);**remote** = agent 经 HTTP 拨出(server 需先跑起来)。

**opencode**(合并进 `~/.config/opencode/opencode.json`):

```jsonc
{
  "mcp": {
    // local: 文件路径形态(<demo-dir> 换成本目录绝对路径)
    "mcp-demo": { "type": "local", "command": ["node", "<demo-dir>/server.build.js"] }
    // local 沙箱内联(平台只收 node -e "<source>"、沙箱里没有你的文件时):
    // "mcp-demo": { "type": "local", "command": ["node", "-e", "<source>"] }
    // remote:
    // "mcp-demo": { "type": "remote", "url": "http://127.0.0.1:3100/mcp" }
    // 带 Bearer: 上面 remote 加 "headers": { "Authorization": "Bearer <token>" }
  }
}
```

`<source>` 提取:`node -p "require('./server.compiled.js').SERVER_SOURCE"`

`-e` 形态跑 http 模式必须加 `--` 分隔符(`node -e "<source>" -- --http`),否则 node 把 `--http` 当成自己的选项报 "bad option"。

## 两种拓扑与生产环境写法

```
local (stdio)                                remote (streamable HTTP)
┌──────────┐ stdin  (JSON-RPC 按行)          ┌──────────┐  POST /mcp (JSON-RPC)
│  agent   │ ───────────────────────┐        │  agent   │ ─────────────────────┐
│(opencode │ ◄───────────────────────┤        │(opencode │ ◄─────────────────────┤
│  等)     │ stdout                  │        │  等)     │        HTTP 响应      │
└──────────┘                          │      └──────────┘                      │
                                        ▼                                          ▼
                                server 子进程                            server HTTP 端点
                          (随 agent 启停, 源码可能内联)                (独立部署, agent 主动拨出)
                                        │
                                        ▼ HTTP 回调 (http_get 工具)
                                外部服务 (可达性受 agent 沙箱网络策略约束)
```

| | local (stdio) | remote (streamable HTTP) |
|---|---|---|
| server 位置 | agent 机器/沙箱内,随会话启停 | 任意可达地址,独立部署 |
| 源码交付 | 文件路径,或内联 `node -e`(沙箱) | 一个 URL |
| 网络前提 | 无(工具内按需出网) | agent → server 必须可达 |
| 依赖约束 | 有——代码进 agent 运行时,沙箱有什么才能用什么 | 无——代码跑在自己家,依赖随便装 |
| 版本耦合 | 与配置一起下发,原子 | server 独立升级,需自行兼容 |
| 鉴权 | 进程边界即边界 | 暴露后必须鉴权(Bearer) |
| 故障域 | server 挂了仅工具失败 | server 挂了可能阻塞 agent 连接/启动 |
| 适合 | 受限沙箱、工具与服务强耦合 | 服务复用、跨 agent 共享 |

**约束互换**——依赖约束只作用于"代码在谁的运行时里跑":

- **local**:代码进 agent 沙箱,沙箱有什么才能用什么——裸 Node → 零依赖手写(本 demo);有 npm → SDK / npx。网络不是问题(工具内按需出网)。
- **remote**:代码跑在自己家,依赖随便装;约束转移到网络——agent → server 必须可达。

**生产环境写法**:能装依赖时别手写,标准写法是官方 SDK,同款工具的 SDK 版本见 `server-sdk.ts`(仅供阅读)。依赖 `@modelcontextprotocol/sdk` + `zod`(入参 schema 真校验);HTTP 传输用 `StreamableHTTPServerTransport`(配 express)。

| 维度 | 手写零依赖(本 demo) | SDK 写法 |
|---|---|---|
| 协议实现 | 自己写分帧/id 关联/错误码(~320 行) | SDK 内置,~30 行起一个 server |
| 版本协商 | 钉死 `2024-11-05` | 自动协商,随协议演进 |
| 进阶能力 | 无 | progress / cancellation / structuredContent / resources / prompts |
| 入参校验 | inputSchema 只是声明给模型看 | zod 真校验,类型自动推导 |
| 调试 | 手搓 smoke | `npx @modelcontextprotocol/inspector` 官方调试器 |

**判据:能装依赖就用 SDK;只有"源码必须以字符串进沙箱"这类约束才值得手写**——且手写版仅是协议子集。

**真实案例的选择**:沙箱 egress 是 IP:端口白名单、只放行 80 端口网关,且 remote MCP 实测拨出方也在沙箱内(受同一白名单约束),local + 80 端口回调是最小改动解。若你的 agent 网络不受限,remote 是更干净的长期形态。

## 关键设计点(源码注释中均有呼应)

1. **stdout = 协议信道,stderr = 诊断日志**(stdio 模式)。混用会破坏 JSON-RPC 分帧;http 模式下 listening 日志才走 stdout(供脚本解析端口)。
2. **按行分帧 + 帧上限**:防御无 newline 的超长输入。
3. **pending drain**:stdin 提前关闭时排空在途请求,不丢响应(`server.ts` 的 `pending` 集合)。
4. **isError 语义**:探针类工具的探测失败(DNS/拒连/超时)是"成功的调用"——返回结构化结果,不置 isError;只有工具级失败(未知工具、坏参数)才置 isError。
5. **共享方法面 + 两个传输适配器**:`dispatch()` 是纯函数(返回 result/error 信封,notification 返回 undefined),stdio/http 各自包装 jsonrpc/id 后走自己的信道——两种传输的行为由此保证一致。
6. **模式选择用 argv 而非 env**:平台不保证把注入的 env/args 转发给 local MCP 进程,但 argv 是 command 数组的一部分,必然随进程下发;所以默认(无参数)必须是 stdio。
7. **双产物 + 一次 transform**:`build.mjs` 同一次 esbuild transform 产出文件形态与字符串形态,保证等价。
8. **模块系统**:两个产物都是 CJS;package.json 不要加 `"type": "module"`(否则 Node 拒收产物:`exports is not defined in ES module scope`)。demo 自己的脚本全用 `.mjs`,扩展名即 ESM。

## 踩坑实录(来自真实案例,含本 demo 开发现场)

1. **沙箱 egress 是 IP:端口白名单**:服务高位端口被静默丢包,表现为**超时**(不是拒连),80 端口网关放行。教训:超时 ≠ 地址错误;探测要带对照组(一条通一条不通)才能归因到白名单。
2. **launcher 不转发 env / args 给 local MCP**:配置只能烧进源码或放进 command 数组;测试/生产环境差异靠对编译产物做字符串替换(split/join,不用 replace 的正则语义)。
3. **remote MCP 的拨出方可能就在沙箱内**(实测:沙箱内 agent 进程日志出现连接失败)。remote 不是网络受限的逃生舱——先用日志定位拨出方,再评估可达性。
4. **local MCP 回调后端时无用户会话**:鉴权二选一——路由跳过登录(匿名,靠服务侧配额约束,凭据不进沙箱)或签名鉴权(密钥必须烧进源码,注意暴露面)。
5. **`"type": "module"` 与 CJS 编译产物冲突**:本 demo 开发时当场踩中,现象即第 8 条引号内报错。
