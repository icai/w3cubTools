import {
  htmlToPug,
  flowToJavascript,
  typescriptToJavascript
} from "@utils/convert/local/js";

declare const self: any;

self.onmessage = ({ data: { id, payload } }) => {
  try {
    let result;
    switch (payload.type) {
      case "html-to-pug":
        result = htmlToPug(payload.value, payload.settings);
        break;
      case "flow-to-javascript":
        result = flowToJavascript(payload.value);
        break;
      case "typescript-to-javascript":
        result = typescriptToJavascript(payload.value);
        break;
      default:
        throw new Error(`Unsupported conversion: ${payload.type}`);
    }
    self.postMessage({ id, payload: { result } });
  } catch (e) {
    self.postMessage({ id, err: e instanceof Error ? e.message : String(e) });
  }
};
