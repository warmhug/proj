import * as vscode from 'vscode';
import { languages } from 'vscode';
import type { ExtensionContext } from 'vscode';

// 给 .txt 文件添加侧边栏大纲视图, 类似 markdown 文件的效果

interface Heading {
  line: number;
  kind: 'parent' | 'child';
  name: string;
  selection: vscode.Range;
}

class MyConfigDocumentSymbolProvider implements vscode.DocumentSymbolProvider {
  public provideDocumentSymbols(
    document: vscode.TextDocument,
    token: vscode.CancellationToken
  ): vscode.DocumentSymbol[] {
    // 标题标记：连续的 = 或 - 至少 4 个；= 为父级, - 为子级
    const headings: Heading[] = [];

    for (let i = 0; i < document.lineCount; i++) {
      const text = document.lineAt(i).text;
      const match = /^(={4,}|-{4,})(.*)$/.exec(text);
      if (!match) {
        continue;
      }

      const name = match[2].trim();
      if (!name) {
        continue;
      }

      // selectionRange 只覆盖标题文字, 点击时精确跳到标题
      const start = text.indexOf(name);
      headings.push({
        line: i,
        kind: match[1][0] === '=' ? 'parent' : 'child',
        name,
        selection: new vscode.Range(i, start, i, start + name.length),
      });
    }

    const symbols: vscode.DocumentSymbol[] = [];
    const lastLine = document.lineCount - 1;

    for (let h = 0; h < headings.length; h++) {
      const cur = headings[h];

      // range 覆盖整段: 到下一个同级标题前一行 (父级被子标题延续)
      let endLine = lastLine;
      for (let n = h + 1; n < headings.length; n++) {
        const next = headings[n];
        if (cur.kind === 'child' || next.kind === 'parent') {
          endLine = next.line - 1;
          break;
        }
      }

      const symbol = new vscode.DocumentSymbol(
        cur.name,
        '',
        cur.kind === 'parent' ? vscode.SymbolKind.Module : vscode.SymbolKind.Namespace,
        new vscode.Range(cur.line, 0, endLine, document.lineAt(endLine).text.length),
        cur.selection
      );

      if (cur.kind === 'parent') {
        symbols.push(symbol);
      } else if (symbols.length) {
        symbols[symbols.length - 1].children.push(symbol);
      }
    }

    // 兜底: 保证子节点 range 被父节点 range 包含
    for (const parent of symbols) {
      for (const child of parent.children) {
        if (child.range.end.isAfter(parent.range.end)) {
          child.range = new vscode.Range(child.range.start, parent.range.end);
        }
      }
    }

    return symbols;
  }
}

export function activate(context: ExtensionContext) {
  console.log('warmhug txt file outline');
  context.subscriptions.push(
    languages.registerDocumentSymbolProvider(
      { scheme: "file", language: "plaintext" },
      new MyConfigDocumentSymbolProvider()
    )
  );
}

export function deactivate() {}
