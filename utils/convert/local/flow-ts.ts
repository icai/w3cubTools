// @ts-ignore
import { convert as convertFlowToTypescript } from "@khanacademy/flow-to-ts";
import * as ts from "typescript";

interface FlowToTypescriptOptions {
  value: string;
  declarationOnly?: boolean;
  isTS?: boolean;
}

export function flowToTypescript({
  value,
  declarationOnly = false,
  isTS = false
}: FlowToTypescriptOptions) {
  const tsCode = isTS ? value : convertFlowToTypescript(value);

  if (!declarationOnly) {
    return tsCode;
  }

  let output = "";

  const options: ts.CompilerOptions = {
    allowJs: true,
    declaration: true,
    emitDeclarationOnly: true,
    jsx: ts.JsxEmit.React,
    skipDefaultLibCheck: true,
    skipLibCheck: true
  };

  // 浏览器内没有文件系统，使用纯内存的 CompilerHost
  const host: ts.CompilerHost = {
    getSourceFile: fileName =>
      ts.createSourceFile(
        fileName,
        fileName === "file.ts" ? tsCode : "",
        ts.ScriptTarget.Latest,
        true
      ),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: (_fileName, text) => {
      output = text;
    },
    getCurrentDirectory: () => "",
    getDirectories: () => [],
    fileExists: fileName => fileName === "file.ts",
    readFile: () => "",
    getCanonicalFileName: fileName => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n"
  };

  const program = ts.createProgram(["file.ts"], options, host);
  program.emit();

  return output;
}
