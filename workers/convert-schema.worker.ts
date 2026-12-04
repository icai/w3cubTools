// TypeScript 编译器体积较大，改为运行时加载并由浏览器跨页面缓存
importScripts("/vendor/typescript.js");

// 必须在 importScripts 之后再加载依赖 TypeScript 的转换实现
const {
  typescriptToJsonSchema,
  typescriptToZod
} = require("@utils/convert/local/schema");

declare const self: any;

self.onmessage = ({ data: { id, payload } }) => {
  try {
    let result;
    switch (payload.type) {
      case "typescript-to-json-schema":
        result = typescriptToJsonSchema(payload.value);
        break;
      case "typescript-to-zod":
        result = typescriptToZod(
          payload.value,
          !!payload.keepComments,
          !!payload.skipParseJSDoc
        );
        break;
      default:
        throw new Error(`Unsupported conversion: ${payload.type}`);
    }
    self.postMessage({ id, payload: { result } });
  } catch (e) {
    self.postMessage({ id, err: e instanceof Error ? e.message : String(e) });
  }
};

export {};
