// @ts-ignore
import { compiler, beautify } from "flowgen";

export function typescriptToFlow(value: string) {
  const result = compiler.compileDefinitionString(value);
  return beautify(result);
}
