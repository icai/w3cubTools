const _self: any = self;
// flowgen 及部分依赖（如 typescript-compiler）会读取 process，Worker 中补一个最小实现
if (typeof _self.process === "undefined") {
  _self.process = { env: {}, argv: [] };
}

// TypeScript 编译器体积较大，改为运行时加载并由浏览器跨页面缓存
importScripts("/vendor/typescript.js");

const { typescriptToFlow } = require("@utils/convert/local/flow");

declare const self: any;

self.onmessage = ({ data: { id, payload } }) => {
  try {
    if (payload.type !== "typescript-to-flow") {
      throw new Error(`Unsupported conversion: ${payload.type}`);
    }

    const result = typescriptToFlow(payload.value);
    self.postMessage({ id, payload: { result } });
  } catch (e) {
    self.postMessage({ id, err: e instanceof Error ? e.message : String(e) });
  }
};

export {};
