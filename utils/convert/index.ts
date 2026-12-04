import request from "@utils/request";
import { getWorker } from "@utils/workerWrapper";
import JsWorker from "@workers/convert-js.worker";
import TsFlowWorker from "@workers/convert-ts-flow.worker";
import FlowTsWorker from "@workers/convert-flow-ts.worker";
import SchemaWorker from "@workers/convert-schema.worker";

export type ConvertRequest =
  | { type: "html-to-pug"; value: string; settings?: Record<string, unknown> }
  | { type: "flow-to-javascript"; value: string }
  | { type: "typescript-to-javascript"; value: string }
  | { type: "typescript-to-flow"; value: string }
  | { type: "flow-to-typescript"; value: string; declarationOnly?: boolean }
  | { type: "typescript-to-typescript-declaration"; value: string }
  | { type: "typescript-to-json-schema"; value: string }
  | {
      type: "typescript-to-zod";
      value: string;
      keepComments?: boolean;
      skipParseJSDoc?: boolean;
    };

export type ConvertResponse = string | { schema?: string; error?: string };

// 转换模式：
// - local（默认）：浏览器内通过 Worker 计算，无需服务器，可直接静态托管到 GitHub Pages
// - api：调用服务端接口，需要在 /api 下部署对应的接口实现
// 通过环境变量快速切换：NEXT_PUBLIC_CONVERT_MODE=api pnpm build
export const CONVERT_MODE =
  process.env.NEXT_PUBLIC_CONVERT_MODE === "api" ? "api" : "local";

// API 模式下接口所在的服务地址，默认同源
const API_BASE = process.env.NEXT_PUBLIC_CONVERT_API_BASE || "";

export const convertNotice =
  CONVERT_MODE === "api"
    ? "This code is converted on the server."
    : "This code is converted locally in your browser.";

type WorkerGroup = "js" | "ts-flow" | "flow-ts" | "schema";

const workerCtors: Record<WorkerGroup, any> = {
  js: JsWorker,
  "ts-flow": TsFlowWorker,
  "flow-ts": FlowTsWorker,
  schema: SchemaWorker
};

const workerGroupByType: Record<ConvertRequest["type"], WorkerGroup> = {
  "html-to-pug": "js",
  "flow-to-javascript": "js",
  "typescript-to-javascript": "js",
  "typescript-to-flow": "ts-flow",
  "flow-to-typescript": "flow-ts",
  "typescript-to-typescript-declaration": "flow-ts",
  "typescript-to-json-schema": "schema",
  "typescript-to-zod": "schema"
};

const workers: Partial<Record<WorkerGroup, ReturnType<typeof getWorker>>> = {};

// Worker 启动后会 importScripts 加载 /vendor/typescript.js，
// 这里提前 preload，让 Worker 脚本和 TypeScript 并行下载。
function preloadTypescript() {
  if (typeof document === "undefined") return;
  if (document.querySelector("link[data-typescript-vendor]")) return;

  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "script";
  link.href = "/vendor/typescript.js";
  link.setAttribute("data-typescript-vendor", "true");
  document.head.appendChild(link);
}

function localConvert(payload: ConvertRequest): Promise<ConvertResponse> {
  const group = workerGroupByType[payload.type];
  if (group !== "js") {
    preloadTypescript();
  }

  let worker = workers[group];
  if (!worker) {
    worker = getWorker(workerCtors[group]);
    workers[group] = worker;
  }
  return worker.send(payload).then(res => res.result);
}

function apiConvert(payload: ConvertRequest): Promise<ConvertResponse> {
  switch (payload.type) {
    case "html-to-pug":
      return request(`${API_BASE}/api/html-to-pug`, {
        value: payload.value,
        settings: payload.settings
      });
    case "flow-to-javascript":
      return request(
        `${API_BASE}/api/flow-to-javascript`,
        payload.value,
        "plain/text"
      );
    case "typescript-to-javascript":
      return request(
        `${API_BASE}/api/typescript-to-javascript`,
        payload.value,
        "plain/text"
      );
    case "typescript-to-flow":
      return request(
        `${API_BASE}/api/typescript-to-flow`,
        payload.value,
        "plain/text"
      );
    case "flow-to-typescript":
      return request(`${API_BASE}/api/flow-to-typescript`, {
        value: payload.value,
        declarationOnly: !!payload.declarationOnly
      });
    case "typescript-to-typescript-declaration":
      return request(`${API_BASE}/api/flow-to-typescript`, {
        value: payload.value,
        declarationOnly: true,
        isTS: true
      });
    case "typescript-to-json-schema":
      return request(
        `${API_BASE}/api/typescript-to-json-schema`,
        payload.value,
        "text/plain"
      );
    case "typescript-to-zod": {
      const params = new URLSearchParams({
        keepComments: String(!!payload.keepComments),
        skipParseJSDoc: String(!!payload.skipParseJSDoc)
      }).toString();
      return request(
        `${API_BASE}/api/typescript-to-zod?${params}`,
        payload.value,
        "text/plain"
      );
    }
  }
}

interface Convert {
  (
    payload: Extract<ConvertRequest, { type: "typescript-to-zod" }>
  ): Promise<{ schema?: string; error?: string }>;
  (
    payload: Exclude<ConvertRequest, { type: "typescript-to-zod" }>
  ): Promise<string>;
}

const convert = ((payload: ConvertRequest) =>
  CONVERT_MODE === "api"
    ? apiConvert(payload)
    : localConvert(payload)) as Convert;

export default convert;
