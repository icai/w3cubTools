const _self: any = self;
// @khanacademy/flow-to-ts 内置的 Babel 源码会读取 process，Worker 中补一个最小实现
if (typeof _self.process === "undefined") {
  const stream = (fd: number) => ({
    fd,
    isTTY: false,
    columns: 0,
    write() {}
  });
  _self.process = {
    env: {},
    argv: [],
    browser: true,
    platform: "browser",
    version: "",
    cwd: () => "/",
    stdout: stream(1),
    stderr: stream(2)
  };
}
// 内置 Babel 依赖的 jsesc 会用 Buffer，Worker 中补一个浏览器实现
if (typeof _self.Buffer === "undefined") {
  _self.Buffer = require("buffer").Buffer;
}

// TypeScript 编译器体积较大，改为运行时加载并由浏览器跨页面缓存
importScripts("/vendor/typescript.js");

const { flowToTypescript } = require("@utils/convert/local/flow-ts");

declare const self: any;

self.onmessage = ({ data: { id, payload } }) => {
  try {
    let result;
    switch (payload.type) {
      case "flow-to-typescript":
        result = flowToTypescript({
          value: payload.value,
          declarationOnly: !!payload.declarationOnly
        });
        break;
      case "typescript-to-typescript-declaration":
        result = flowToTypescript({
          value: payload.value,
          declarationOnly: true,
          isTS: true
        });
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
