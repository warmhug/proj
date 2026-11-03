import { ThemeColor, ThemeIcon, window, commands } from 'vscode';
import type { ExtensionContext, Terminal } from 'vscode';
// import terminalConfigs from "./terminal.json";
import { getConfig, createOutputChannel } from "./utils";

interface TerminalConfig {
  name: string;
  cwd: string;
  commands: string[];
  autoExecuteCommands?: boolean;
  // https://code.visualstudio.com/api/references/icons-in-labels#icon-listing
  icon?: string;
  // https://code.visualstudio.com/docs/getstarted/theme-color-reference
  color?: string;
}

async function disposeAllTerminals(timeout = 3000): Promise<void> {
  const terminals = [...window.terminals];
  if (terminals.length === 0) {
    return;
  }
  const pending = new Set<Terminal>(terminals);
  await new Promise<void>(resolve => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const disposable = window.onDidCloseTerminal(closed => {
      pending.delete(closed);
      if (pending.size === 0) {
        if (timer) {
          clearTimeout(timer);
        }
        disposable.dispose();
        resolve();
      }
    });
    timer = setTimeout(() => {
      disposable.dispose();
      resolve();
    }, timeout);
    terminals.forEach(terminal => terminal.dispose());
  });
}

async function createTerminal(config: TerminalConfig, parentTerminal?: Terminal) {
  const terminal = window.createTerminal({
    name: config.name,
    cwd: config.cwd,
    iconPath: config.icon ? new ThemeIcon(config.icon) : undefined,
    color: config.color ? new ThemeColor(config.color) : undefined,
    location: parentTerminal ? { parentTerminal } : undefined,
  });
  config.commands?.forEach(command => {
    terminal.sendText(command, config?.autoExecuteCommands ?? false);
  });
  terminal.show();
  return terminal;
}

async function iteration(data: any, func: any, func1: any) {
  for (const item of data) {
    if (Array.isArray(item)) {
      const [first, ...rest] = item;
      const res = await func?.(first);
      for (const restItem of rest) {
        await func1?.(restItem, res);
      }
    } else {
      await func(item);
    }
  }
}

async function terminal() {
  const terminalConfigs = getConfig('terminal');
  // createOutputChannel({
	// 	content: `terminalConfigs ` + JSON.stringify(terminalConfigs, null, 2),
	// });
  // 先关闭所有已打开的终端，再统一新建
  await disposeAllTerminals();
  await iteration(
    terminalConfigs,
    async (config: TerminalConfig) => {
      return await createTerminal(config);
    },
    async (config: TerminalConfig, preRes: any) => {
      // window.showInformationMessage(`exist1: ${preRes.name}`);
      await createTerminal(config, preRes);
    },
  );
}

export function activate(context: ExtensionContext) {
  // terminal();
  context.subscriptions.push(commands.registerCommand('warmhug.terminalInit', () => {
    terminal();
  }));
  context.subscriptions.push(commands.registerCommand('warmhug.terminalCloseAll', () => {
    disposeAllTerminals();
  }));
}

export function deactivate() {}
