import html2pug from "html2pug";
import { parse, print } from "recast";
import { transformFromAstSync } from "@babel/core";
import transformFlow from "@babel/plugin-transform-flow-strip-types";
import transformTypescript from "@babel/plugin-transform-typescript";
// @ts-ignore
import getBabelOptions from "recast/parsers/_babel_options";
import { parser as babelParser } from "recast/parsers/babel";

export function htmlToPug(value: string, settings?: any) {
  return html2pug(value, settings);
}

export function flowToJavascript(value: string) {
  const ast = parse(value, {
    parser: require("recast/parsers/flow")
  });

  // @ts-ignore
  const { ast: transformedAST } = transformFromAstSync(ast, value, {
    cloneInputAst: false,
    code: false,
    ast: true,
    plugins: [transformFlow],
    configFile: false
  });
  const result = print(transformedAST as any).code;

  return result;
}

export function typescriptToJavascript(value: string) {
  const ast = parse(value, {
    parser: {
      parse: (source, options) => {
        // @ts-ignore
        const babelOptions = getBabelOptions(options);
        babelOptions.plugins.push("typescript", "jsx");
        return babelParser.parse(source, babelOptions);
      }
    }
  });

  // @ts-ignore
  const { ast: transformedAST } = transformFromAstSync(ast, value, {
    cloneInputAst: false,
    code: false,
    ast: true,
    plugins: [transformTypescript],
    configFile: false
  });
  const result = print(transformedAST as any).code;

  return result;
}
