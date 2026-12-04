import * as ts from "typescript";
import { generate } from "ts-to-zod";
import { createParser } from "ts-json-schema-generator/dist/factory/parser";
import { createFormatter } from "ts-json-schema-generator/dist/factory/formatter";
import { SchemaGenerator } from "ts-json-schema-generator/dist/src/SchemaGenerator";

const schemaConfig: any = {
  path: "file.ts",
  expose: "all",
  jsDoc: "extended",
  type: "*"
};

// 浏览器内没有文件系统，使用纯内存的 CompilerHost
function createProgram(sourceText: string) {
  const options: ts.CompilerOptions = {
    allowJs: true,
    skipDefaultLibCheck: true,
    skipLibCheck: true
  };

  const host: ts.CompilerHost = {
    getSourceFile: fileName =>
      ts.createSourceFile(
        fileName,
        fileName === "file.ts" ? sourceText : "",
        ts.ScriptTarget.Latest,
        true
      ),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => {},
    getCurrentDirectory: () => "",
    getDirectories: () => [],
    fileExists: fileName => fileName === "file.ts",
    readFile: () => "",
    getCanonicalFileName: fileName => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n"
  };

  return ts.createProgram(["file.ts"], options, host);
}

export function typescriptToJsonSchema(value: string) {
  const program = createProgram(value);
  const parser = createParser(program as any, schemaConfig);
  const formatter = createFormatter(schemaConfig);
  const generator = new SchemaGenerator(
    program as any,
    parser,
    formatter,
    schemaConfig
  );

  return JSON.stringify(generator.createSchema("*"), null, 2);
}

export function typescriptToZod(
  value: string,
  keepComments = false,
  skipParseJSDoc = false
) {
  const schemaGenerator = generate({
    sourceText: value,
    keepComments,
    skipParseJSDoc
  });

  const schema = schemaGenerator.getZodSchemasFile("./types");

  return {
    schema: schema
      .split(/\r?\n/)
      .slice(1)
      .join("\n"),
    error: schemaGenerator.errors[0]
  };
}
