

系统提示词 https://github.com/google-gemini/gemini-cli/blob/v0.11.3/packages/core/src/core/prompts.ts


# 2025-11 gemini-cli 0.11.3

- ai/aaid-cli/dist/src/config/config.js
修改默认模型  const defaultModel = DEFAULT_GEMINI_FLASH_MODEL;

- ai/aaid-cli-core/dist/src/ide/ide-installer.js
修改安装路径 downloadUrl

- ai/aaid-cli-core/dist/src/agents/codebase-investigator.js
max_turns 15 -> 30

- ai/aaid-cli-core/dist/src/agents/executor.js
const validationResult = outputConfig.schema.safeParse(JSON.parse(outputValue)); 关键修改
saveLogs('codebase-investigator run times', turnCounter);

- ai/aaid-cli-core/dist/src/config/config.js
model: params.codebaseInvestigatorSettings?.model ?? DEFAULT_GEMINI_FLASH_MODEL

- ai/aaid-cli-core/dist/src/core/tokenLimits.js
DEFAULT_GEMINI_FLASH_MODEL 限制为 64_000

- ai/aaid-cli/dist/src/ui/AppContainer.js
ide.hasSeenNudge 改为  hasSeenIdeIntegrationNudge（修复启动始终需要安装插件的问题）
hasSeenIdeIntegrationNudge 改为 ide.hasSeenNudge （修复安装插件后立即卸载导致的第二次运行aaid不安装的问题）

- ai/aaid-cli/dist/src/ui/IdeIntegrationNudge.js
提示内容改为中文 ideIntegrationNudge

- ai/aaid-cli/dist/src/ui/commands/*
command 添加中文描述

- ai/aaid-cli/dist/src/ui/components/ModelDialog.js
注释内容
// {
//     value: DEFAULT_GEMINI_FLASH_LITE_MODEL,
//     title: 'Flash-Lite',
//     description: 'For simple tasks that need to be done quickly',
//     key: DEFAULT_GEMINI_FLASH_LITE_MODEL,
// },

- ai/aaid-cli/dist/src/services/BuiltinCommandLoader.js
注释指令
// authCommand,
// bugCommand,

- ai/aaid-cli-core/dist/src/tools/ripGrep.js
删除 downloadRipGrep

- ai/aaid-cli/dist/src/gemini.js
const localeTxts = localZh.customWittyPhrases;
// await relaunchAppInChildProcess(memoryArgs, []);

* ai/a2a-server/dist/src/http/app.js
// import { GCSTaskStore, NoOpTaskStore } from '../persistence/gcs.js';
// if (bucketName) {
//     logger.info(`Using GCSTaskStore with bucket: ${bucketName}`);
//     const gcsTaskStore = new GCSTaskStore(bucketName);
//     taskStoreForExecutor = gcsTaskStore;
//     taskStoreForHandler = new NoOpTaskStore(gcsTaskStore);
// }

* ai/aaid-cli/dist/src/ui/components/DebugProfiler.js
import { FixedDeque } from 'mnemonist'; 改为 import mnemonist from 'mnemonist';
const { FixedDeque }  = mnemonist;

* ai/aaid-cli-core/dist/index.js
添加 export {FinishReason} from './src/genai/index.js'

* ai/aaid-cli-core/dist/src/utils/shell-utils.js
saveLogs

- ai/aaid-cli-core/package.json
web-tree-sitter 升级为 0.25.10


### sandbox

修改sb文件可修改目录及文件
- ai/aaid-cli/dist/src/utils/sandbox-macos-permissive-closed.sb
- ai/aaid-cli/dist/src/utils/sandbox-macos-permissive-open.sb
- ai/aaid-cli/dist/src/utils/sandbox-macos-permissive-proxied.sb
- ai/aaid-cli/dist/src/utils/sandbox-macos-restrictive-closed.sb
- ai/aaid-cli/dist/src/utils/sandbox-macos-restrictive-open.sb
- ai/aaid-cli/dist/src/utils/sandbox-macos-restrictive-proxied.sb

将文件里的 .gemini 改为 .aaid
添加
    (subpath "/tmp")
    (subpath "/private/tmp")

### 版本更新检测

- ai/aaid-cli/dist/src/ui/utils/updateCheck.js
nightly 改为 alpha

- ai/aaid-cli/dist/src/utils/handleAutoUpdate.js
nightly 改为 alpha
增加
env: {
  ...process.env,
  npm_config_registry: 'https://ccNpm.xx.yy'
}

- ai/aaid-cli/dist/src/utils/installationInfo.js
把 @google/gemini-cli 改为 @afx/aaid-cli


### prompts.js 变更

- ai/aaid-cli-core/dist/src/routing/strategies/classifierStrategy.js
todo

- ai/aaid-cli-core/dist/src/utils/environmentContext.js
删除 This is the Gemini CLI

- ai/aaid-cli-core/dist/src/core/prompts.js
修改
- **Proactiveness:** Fulfill the user's request thoroughly.
- **Websites (Frontend):** React (JavaScript/TypeScript) with antd components.
- **Full-stack:** Next.js  删除
其他同 v0.3.4 版本


### 删除 @google/genai / google-auth-library / gaxios
* ai/aaid-cli-core/dist/src/genai/index.js 添加
export class ApiError extends Error {
    constructor(options) {
        super(options.message);
        this.name = 'ApiError';
        this.status = options.status;
        Object.setPrototypeOf(this, ApiError.prototype);
    }
}

- ai/aaid-cli-core/dist/src/mcp/sa-impersonation-provider.js
// import { GoogleAuth } from 'google-auth-library';
// this.auth = new GoogleAuth();
const newTokens = {
    // access_token: idToken,
    access_token: 'idToken',
    token_type: 'Bearer',
};
return newTokens;

- ai/aaid-cli-core/dist/src/mcp/google-auth-provider.js  注释 GoogleAuth 代码
// import { GoogleAuth } from 'google-auth-library';
// this.auth = new GoogleAuth({
// const client = await this.auth.getClient();
// const accessTokenResponse = await client.getAccessToken();
// if (!accessTokenResponse.token) {
// access_token: accessTokenResponse.token,

- ai/aaid-cli-core/dist/src/code_assist/oauth2.js
// import { OAuth2Client, Compute, CodeChallengeMethod, } from 'google-auth-library';
initOauthClient 函数直接 return {};

- ai/aaid-cli-core/dist/src/config/config.js
// import { WebSearchTool } from '../tools/web-search.js';
// registerCoreTool(WebSearchTool, this);
import locales from '../.i18n/zh.js';
const localeTxts = locales.config;


### 修改文案

- ai/aaid-cli/dist/src/config/extension.js
if (!config.contextFileName) {
  return ['.aaid.md'];
}

- ai/aaid-cli/dist/src/ui/hooks/usePhraseCycler.js
GEMINI -> AAID
做翻译并只保留少数有用文案.

- ai/aaid-cli/dist/src/config/extension.js
系统中所有 GEMINI.md -> .aaid.md

- ai/aaid-cli/dist/src/ui/AppContainer.js
Refreshing hierarchical memory (GEMINI.md or other
改为 .aaid.md

- ai/aaid-cli/dist/src/ui/hooks/useShowMemoryCommand.js
GEMINI.md 改为 .aaid.md

- ai/aaid-cli/dist/src/ui/commands/initCommand.js
'GEMINI.md';  改为 .aaid.md

- - ai/aaid-cli/dist/src/ui/commands/directoryCommand.js
Successfully added GEMINI.md files  改为 .aaid.md

- ai/aaid-cli/dist/src/ui/components/Tips.js
GEMINI.md 改为 .aaid.md

- ai/aaid-cli-core/dist/src/utils/paths.js
export const GEMINI_DIR = '.gemini'; 改为 .aaid

- ai/aaid-cli-core/dist/src/tools/memoryTool.js
export const DEFAULT_CONTEXT_FILENAME = '.aaid.md';
export const MEMORY_SECTION_HEADER = '## AAID Added Memories';

- ai/aaid-cli-core/dist/src/utils/memoryDiscovery.js
No GEMINI.md files found in hierarchy  改为 .aaid


### 基础修改

* ai/aaid-cli/dist/src/ui/components/messages/DiffRenderer.js
import { Box, Text, useIsScreenReaderEnabled } from 'ink';
去掉 useIsScreenReaderEnabled 检测屏幕是否是可阅读的终端 需要升级ink版本 故去掉
const screenReaderEnabled = useIsScreenReaderEnabled(); 改为 const screenReaderEnabled = false;

* ai/aaid-cli/dist/src/ui/components/GeminiRespondingSpinner.js
import { Text, useIsScreenReaderEnabled } from 'ink';
改为
import { Text } from 'ink'; const isScreenReaderEnabled = false;

* ai/aaid-cli/dist/src/ui/components/Notifications.js
import { Box, Text, useIsScreenReaderEnabled } from 'ink'; 同上

* ai/aaid-cli/dist/src/ui/components/Composer.js
import { Box, Text, useIsScreenReaderEnabled } from 'ink'; 去掉 useIsScreenReaderEnabled

* ai/aaid-cli/dist/src/ui/App.js
import { useIsScreenReaderEnabled } from 'ink'; 去掉

- ai/aaid-cli-core/package.json
tree-sitter-bash 0.23.1 升级为 0.25.0 必须！！！
添加模块 "esbuild-plugin-wasm": "^1.1.0"
添加 dependencies ->
    "@afx/ajv": "^8.17.10",
    "@afx/ajv-formats": "^2.1.4",
    "zod-to-json-schema": "^3.24.6"

* ai/aaid-cli-core/dist/src/telemetry/gcp-exporters.js 删除跟新类型的远程日志相关
* ai/aaid-cli-core/dist/src/telemetry/index.js
注释 export { GcpTraceExporter, GcpMetricExporter, GcpLogExporter, } from './gcp-exporters.js';
* ai/aaid-cli-core/dist/src/telemetry/clearcut-logger/clearcut-logger.js
import { FixedDeque } from 'mnemonist'; 改为 import mnemonist from 'mnemonist';
const { FixedDeque }  = mnemonist;
* ai/aaid-cli-core/dist/src/telemetry/sdk.js
删除 useDirectGcpExport 的类型
OTLPLogExporterHttp 替换为 OTLPLogExporter 去掉包 @opentelemetry/exporter-logs-otlp-http
import { resourceFromAttributes } from '@opentelemetry/resources';
改为 =》import resources from '@opentelemetry/resources';
const {resourceFromAttributes} = resources


## vs code 插件

- ai/vscode-ide-companion/scripts/pack.js
添加打包脚本

- ai/vscode-ide-companion/package.json
"package": "node ./scripts/pack.js",

- ai/vscode-ide-companion/src/extension.ts
添加checkUpdate函数
try catch geminiCmd
添加 aaid 运行前置检测，判断系统已安装的node版本并自动切换到最高版本运行

添加 resetSettingsIdeConfig 函数，卸载后重置IDE配置参数

// checkForUpdates(context, log, isManagedExtensionSurface);

增加 ai/vscode-ide-companion/src/utils/preRunCheck.ts

const geminiCmd = 'gemini'; 改为 const geminiCmd = 'aaid';
注释
// vscode.commands.registerCommand('gemini-cli.showNotices', async () => {
//   const noticePath = vscode.Uri.joinPath(
//     context.extensionUri,
//     'NOTICES.txt',
//   );
//   await vscode.window.showTextDocument(noticePath);
// }),

- ai/aaid-cli-core/dist/src/ide/constants.js
- ai/aaid-cli-core/dist/src/ide/ide-client.js
Gemini CLI -> AAID CLI

- ai/vscode-ide-companion/package.json
添加  {"command": "gemini-cli.runGeminiCLI",  "group": "navigation"}

- aaid-cli.debug.logging.enabled -> aaid-cli.debug.logging.activated

- 修改 esbuild.js 添加 wasm 插件
使用 https://github.com/google-gemini/gemini-cli/blob/v0.11.3/esbuild.config.js 这里代码
function createWasmPlugins()

- ai/vscode-ide-companion/package.json
添加 "semver": "^7.7.2", "@types/semver": "^7.5.8",
"prepackage": "npm run generate:notices && npm run check-types && npm run lint && npm run build:prod",
删除 'npm run generate:notices &&'
删除 "build": "npm run build:dev",

- ai/vscode-ide-companion/src/diff-manager.ts
'@afx/aaid-cli-core/src/ide/types.js'; 改为 '@afx/aaid-cli-core';
// import { type JSONRPCNotification } from '@modelcontextprotocol/sdk/types.js';

- ai/vscode-ide-companion/src/ide-server.ts
添加 (notification: any) =>
- ai/vscode-ide-companion/src/open-files-manager.ts
private openFiles: File[] = []; 改为 private openFiles: any[] = [];

- ai/aaid-cli-core/dist/src/ide/ideContext.js 重复引用
删除 IdeContextNotificationSchema
删除 IdeDiffAcceptedNotificationSchema
删除 IdeDiffClosedNotificationSchema
添加 FileSchema IdeContextSchema 等

- ai/aaid-cli-core/dist/src/ide/ide-installer.js
删除以下
const result = child_process.execSync(command, { stdio: 'pipe' });
if (result.status !== 0) {
    throw new Error(`Failed to install extension: ${result.stderr?.toString()}`);
}

自动安装vscode插件  将原来的

const result = child_process.spawnSync(
  commandPath,
  [
    '--install-extension',
    'google.gemini-cli-vscode-ide-companion',
    '--force',
  ],
  { stdio: 'pipe', shell: this.platform === 'win32' },
);

改为

const downloadUrl = 'https://origin.xx.yy/galaxy/afx/aaid/0.1.0-beta/extension/aaid-cli-vscode-ide-companion-0.11.3.vsix';
const command = `url="${downloadUrl}"; file="/tmp/$(basename "$url")"; curl -L -o "$file" "$url" && "${commandPath}" --install-extension "$file" --force && rm -f "$file"`;
const result = child_process.execSync(command, { stdio: 'pipe' });

- ai/vscode-ide-companion/package.json
添加 避免出现warning
"repository": {
  "type": "git",
  "url": "git+https://github.com/google-gemini/gemini-cli.git"
},

- 需要 ai/aaid-cli-core/dist/index.d.ts
- 需要 ai/aaid-cli-core/dist/src/ide/types.ts
- 需要 ai/aaid-cli-core/dist/src/ide/detect-ide.ts









# 2025-09 gemini-cli 0.3.4

尝试兼容 node 18 版本 `"overrides": { "react": "18.3.1", "ink": "5.2.1", "undici": "6.13.0" }`
测试出的问题: /aaid-cli-core/dist/src/ide/ide-client.js 里 EnvHttpProxyAgent 不存在.  在输入 中文 时, 最后一个字不停自动重复输入.

- ai/aaid-cli/dist/src/ui/hooks/usePromptCompletion.js 自动补全
const response = await geminiClient.generateContent

- ai/aaid-cli-core/dist/src/core/tokenLimits.js
export const DEFAULT_TOKEN_LIMIT = 1_048_576; 改为 128000

- ai/aaid-cli-core/dist/src/code_assist/codeAssist.js
- ai/aaid-cli-core/dist/src/code_assist/server.js
gcConfig 参数

- ai/aaid-cli-core/dist/src/config/models.js
- ai/aaid-cli-core/dist/src/config/  新增 ser-xx 几个文件

- ai/aaid-cli/dist/src/commands/mcp/add.js
公司 关键词  add1McpServer

- ai/aaid-cli-core/dist/index.js
增加 export { saveLogs } from './src/config/ser-logs.js';
- ai/aaid-cli/dist/src/ui/components/messages/ToolConfirmationMessage.js
增加 saveLogs;


### bug 修复

- ai/aaid-cli-core/dist/src/services/gitService.js
mac m1 电脑必现. https://github.com/google-gemini/gemini-cli/issues/11570#issuecomment-3430623253
await repo.checkIsRepo(CheckRepoActions.IS_REPO_ROOT)

Error: Failed to initialize checkpointing: error: unknown option `initial-branch=main'
需要 git version 2.28 or later
2025-10-19


### 版本更新检测

入口是 ai/aaid-cli/dist/src/gemini.js 的 checkForUpdates

- ai/aaid-cli/dist/src/ui/utils/updateCheck.js
  添加 `process.env.npm_config_registry="https://ccNpm.xx.yy";`
  const updateInfo = await createNotifier('latest').fetchInfo(); 改 latest 为 alpha

- ai/aaid-cli/dist/src/utils/installationInfo.js
  修改 @google/gemini-cli@latest 为 @afx/aaid-cli 添加 registry / versionTag

- ai/aaid-cli/package.json
  添加 semver 与 update-notifier


### prompts.js 变更

- ai/aaid-cli/dist/src/ui/commands/initCommand.js
修改
You are an AI agent that brings the power of Gemini directly into the terminal. 改为 You are an AI agent.

- ai/aaid-cli-core/dist/src/core/prompts.js

新增
**IMPORTANT**: Always prioritize using tools and return the correct tool response format. 请一定优先使用工具, 并返回正确的工具响应格式.

修改
1. **Understand Requirements:** Analyze the user's request
2. **Propose Plan:** Formulate an internal development plan
- **Websites (Frontend):** React (JavaScript/TypeScript) with (使用 @afx/rocket-ui 它类似 ant design version 3/4 只是包的名字不一样, api 用法一样.)
- **Full-stack:** Next.js (React/Node.js) using @afx/rocket-ui for the frontend, or Node.js for the backend.
- **Respect User Confirmations:** Most tool calls
user: Write tests for someFile.ts
- **CLIs:** Python or Go or Node.js.

删除
- **Back-End APIs:** Node.js with Express.js (JavaScript/TypeScript) or Python with FastAPI.
- **Mobile App:** Compose Multiplatform (Kotlin Multiplatform)
- **3d Games:** HTML/CSS/JavaScript with Three.js.
- **2d Games:** HTML/CSS/JavaScript.
4. **Implementation:** Autonomously implement each feature and design element per the approved plan utilizing all available tools. When starting ensure you scaffold the application using '${ShellTool.Name}' for commands like 'npm init', 'npx create-react-app'. Aim for full scope completion. Proactively create or source necessary placeholder assets (e.g., images, icons, game sprites, 3D models using basic primitives if complex assets are not generatable) to ensure the application is visually coherent and functional, minimizing reliance on the user to provide these. If the model can generate simple assets (e.g., a uniformly colored square sprite, a simple 3D cube), it should do so. Otherwise, it should clearly indicate what kind of placeholder has been used and, if absolutely necessary, what the user might replace it with. Use placeholders only when essential for progress, intending to replace them with more refined versions or instruct the user on replacement during polishing if generation is not feasible.
5. **Verify:** Review work against the original request, the approved plan. Fix bugs, deviations, and all placeholders where feasible, or ensure placeholders are visually adequate for a prototype. Ensure styling, interactions, produce a high-quality, functional and beautiful prototype aligned with design goals. Finally, but MOST importantly, build the application and ensure there are no compile errors.
6. **Solicit Feedback:** If still applicable, provide instructions on how to start the application and request user feedback on the prototype.
If a user cancels a function call, respect their choice and do _not_ try to make the function call again. It is okay to request the tool call again _only_ if the user requests that same tool call on a subsequent prompt.


### 删除 @google/genai / google-auth-library / gaxios
> @afx/aaid-cli@0.3.4-alpha.11 之后

使用 axios 替换 gaxios.
@google/genai 包删除 添加在 ai/aaid-cli-core-v0.3.4/dist/src/genai 文件夹下

- ai/aaid-cli-core/dist/src/mcp/google-auth-provider.js
- ai/aaid-cli-core/dist/src/code_assist/oauth2.js

- ai/aaid-cli-core/dist/src/core/contentGenerator.js
注释 // if (config.authType === AuthType.USE_GEMINI ||

- ai/aaid-cli-core/dist/src/core/geminiRequest.js.js
- ai/aaid-cli/dist/src/ui/hooks/shellCommandProcessor.js
- ai/aaid-cli/dist/src/ui/hooks/slashCommandProcessor.js

- ai/aaid-cli-core/dist/src/config/config.js
// import { WebSearchTool } from '../tools/web-search.js';


### 修改文案

- ai/aaid-cli/dist/src/config/extension.js
if (!config.contextFileName) {
  return ['.aaid.md'];
}

- ai/aaid-cli/dist/src/ui/AppContainer.js
Refreshing hierarchical memory (GEMINI.md or other
改为 .aaid.md

- ai/aaid-cli/dist/src/ui/hooks/useShowMemoryCommand.js
Hierarchical memory (GEMINI.md or other context
改为 .aaid.md

- ai/aaid-cli/dist/src/ui/commands/initCommand.js
const fileName = 'GEMINI.md';  改为 .aaid.md

- ai/aaid-cli/dist/src/ui/commands/directoryCommand.js
Successfully added GEMINI.md files  改为 .aaid.md

- ai/aaid-cli/dist/src/ui/components/Tips.js
GEMINI.md 改为 .aaid.md

- ai/aaid-cli/dist/src/config/settings.js
export const SETTINGS_DIRECTORY_NAME = '.gemini'; 改为 .aaid
修改路径 const workspaceSettingsPath = path.join(workspaceDir, GEMINI_DIR, 'settings.json');

- ai/aaid-cli-core/dist/src/code_assist/oauth-credential-storage.js
const GEMINI_DIR = '.gemini'; 改为 .aaid

- ai/aaid-cli-core/dist/src/config/storage.js
export const GEMINI_DIR = '.gemini'; 改为 .aaid

- ai/aaid-cli-core/dist/src/mcp/token-storage/file-token-storage.js
const configDir = path.join(os.homedir(), '.gemini'); 改为 .aaid

- ai/aaid-cli-core/dist/src/tools/memoryTool.js
export const GEMINI_CONFIG_DIR = '.gemini';
export const DEFAULT_CONTEXT_FILENAME = 'GEMINI.md';
改为 .aaid

- ai/aaid-cli-core/dist/src/utils/memoryDiscovery.js
No GEMINI.md files found in hierarchy  改为 .aaid

- ai/aaid-cli-core/dist/src/utils/paths.js
export const GEMINI_DIR = '.gemini'; 改为 .aaid

- ai/aaid-cli/dist/src/config/trustedFolders.js
export const SETTINGS_DIRECTORY_NAME = '.gemini'; 改为 .aaid

### 基础修改

- 注意: 在 ai/aaid-cli-core/dist/src/tools 目录 搜索 geminiClient 会有调用 generateContent 模型接口的情况.
- ai/aaid-cli-core/dist/src/tools/web-fetch.js
llmContent: `Can not use web fetch.`,
- ai/aaid-cli-core/dist/src/tools/web-search.js
returnDisplay: `Can not use Google Search.`,

- ai/aaid-cli/dist/src/ui/components/Help.js
快捷键 汉化 改顺序

- ai/aaid-cli/dist/src/gemini.js 修改 默认设置
settings.setValue(SettingScope.User, 'skipNextSpeakerCheck', true);
settings.setValue(SettingScope.User, 'security.auth.selectedType', AuthType.LOGIN_WITH_GOOGLE);

- ai/aaid-cli/dist/src/utils/dialogScopeUtils.js 禁止系统设置
// { label: SCOPE_LABELS[SettingScope.System], value: SettingScope.System }
搜索 getSystemSettingsPath 比如 macOS 系统设置 最终会有两个文件:
/Library/Application Support/GeminiCli/settings.json
/Library/Application Support/GeminiCli/settings-defaults.json

- ai/aaid-cli/dist/src/ui/commands/docsCommand.js
const docsUrl = 'https://goo.gle/gemini-cli-docs';

- ai/aaid-cli-core/dist/index.js
export { makeFakeConfig } from './src/test-utils/config.js';  删除

- ai/aaid-cli/dist/src/core/initializer.js  阻止授权弹窗
const shouldOpenAuthDialog = false;

- ai/aaid-cli/dist/src/ui/AppContainer.js  阻止授权弹窗
const isAuthDialogOpen = false;
const isAuthenticating = false;

- 删除所有 能显示给用户 的 字符串 中含有的 Gemini .
- 添加 依赖 "@xterm/headless": "5.5.0".
- 将所有 dependence 换成内部依赖及其对应版本.
- 删除所有的跟 test/mock 相关代码和文件.


## vs code 插件

[ideContext.d.ts](../aaid-cli-core/dist/src/ide/ideContext.d.ts)
[index.d.ts](../aaid-cli-core/dist/src/index.d.ts)
[index.d.ts](../aaid-cli-core/dist/index.d.ts)

升级版本 @modelcontextprotocol/sdk 到 1.15.1 以上. 处理 ajv版本问题

删除 gemini-cli.showNotices指令 将内部提示及title都改为aaid
修改vscode插件eslint配置 关闭@typescript-eslint/naming-convention 校验
删除 ide-server 中的 import type 12  14 行












# 2025-07 修改 gemini-cli 0.1.9

## 修改代码

- ai/aaid-cli-core/dist/src/code_assist/server.js
大量改动

- ai/aaid-cli-core/dist/src/tools/mcp-client.js
公司 关键词 add1MCPStatusChangeListener

- ai/aaid-cli/dist/src/config/settings.js
path.join(workspaceDir, GEMINI_DIR, 'settings.json')

- ai/aaid-cli/dist/src/ui/App.js
// checkForUpdates().then(setUpdateMessage);
!settings.merged.hideTips &&

- ai/aaid-cli/dist/src/gemini.js
settings.setValue(SettingScope.User, 'selectedAuthType', AuthType.LOGIN_WITH_GOOGLE);
settings.setValue(SettingScope.User, 'usageStatisticsEnabled', false);
// logUserPrompt

- ai/aaid-cli/dist/src/ui/hooks/useGeminiStream.js
// logUserPrompt

- ai/aaid-cli/dist/src/ui/hooks/useAuthCommand.js
setIsAuthenticating(false);

- ai/aaid-cli-core/dist/src/code_assist/oauth2.js
const OAUTH_CLIENT_SECRET = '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'; 删除
return client;

- ai/aaid-cli-core/dist/src/core/geminiChat.js
// this._logApiRequest(requestContents, this.config.getModel());
// this._logApiError
// await this._logApiResponse

- ai/aaid-cli-core/dist/src/tools/read-many-files.js
return `Will attempt to read and concatenate files:\n ${pathDesc}

- ai/aaid-cli-core/dist/src/config/models.js
export const DEFAULT_GEMINI_MODEL = 'Devstral-Small-2505';
export const DEFAULT_GEMINI_FLASH_MODEL = 'Devstral-Small-2505';
export const DEFAULT_GEMINI_EMBEDDING_MODEL = '';

- ai/aaid-cli-core/dist/src/core/prompts.js
Note: When using tools, the returned content must conform to the format. It is forbidden to return content field values like this: "run_shell_command{"command": "npm run demo", "description": "Running the npm run demo command."}". Instead, it should return data like this:
"tool_calls": [{
  "id": "u3ssefwsd",
  "type": "function",
  "function": {
    "name": "run_shell_command",
    "arguments": "{"command": "npm run demo", "description": "Running the npm run demo command."}"
  }
}]
..
注意: 当使用工具时, 返回的内容一定要符合格式, 禁止返回类似这样的 "run_shell_command{\"command\": \"npm run demo\", \"description\": \"Running the npm run demo command.\"}" content 字段值. 而应该返回这样的数据:
"tool_calls": [{
  "id": "u3ssefwsd",
  "type": "function",
  "function": {
    "name": "run_shell_command",
    "arguments": "{\"command\": \"npm run demo\", \"description\": \"Running the npm run demo command.\"}"
  }
}]

### 修改文案

- ai/aaid-cli-core/dist/src/config/config.js
// console.log('Data collection is disabled.');

- ai/aaid-cli/dist/src/ui/components/Tips.js
(like GEMINI.md) files to

### 基础修改

- ai/aaid-cli/dist/src/ui/utils/updateCheck.js 删除

- ai/aaid-cli/package.json
删除 dependencies -> "update-notifier": "^7.3.1", "@types/update-notifier": "^6.0.8",
添加 dependencies ->
  "ansi-escapes": "^7.0.0",
  "chalk": "^5.3.0",
删除 "devDependencies": {
  "@babel/runtime": "^7.27.6",
  "@testing-library/react": "^16.3.0",
  "@types/command-exists": "^1.2.3",
  "@types/diff": "^7.0.2",
  "@types/dotenv": "^6.1.1",
  "@types/node": "^20.11.24",
  "@types/react": "^19.1.8",
  "@types/react-dom": "^19.1.6",
  "@types/semver": "^7.7.0",
  "@types/shell-quote": "^1.7.5",
  "@types/yargs": "^17.0.32",
  "ink-testing-library": "^4.0.0",
  "jsdom": "^26.1.0",
  "pretty-format": "^30.0.2",
  "react-dom": "^19.1.0",
  "typescript": "^5.3.3",
  "vitest": "^3.1.1"
},

- ai/aaid-cli-core/package.json
添加 dependencies ->
  "@opentelemetry/api-logs": "^0.52.0",
  "@opentelemetry/resources": "^1.25.0",
  "@opentelemetry/sdk-logs": "^0.52.0",
  "@opentelemetry/sdk-metrics": "^1.25.0",
  "@opentelemetry/sdk-trace-node": "^1.25.0",
  "@opentelemetry/semantic-conventions": "^1.25.0",
  "@opentelemetry/otlp-exporter-base": "^0.52.0",
  "mime-types": "^3.0.1",

删除 "devDependencies": {
  "@types/diff": "^7.0.2",
  "@types/dotenv": "^6.1.1",
  "@types/micromatch": "^4.0.8",
  "@types/minimatch": "^5.1.2",
  "@types/ws": "^8.5.10",
  "typescript": "^5.3.3",
  "vitest": "^3.1.1"
},
