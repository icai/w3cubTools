import ConversionPanel from "@components/ConversionPanel";
import * as React from "react";
import { useCallback } from "react";
import convert, { convertNotice } from "@utils/convert";
import { Alert } from "evergreen-ui";

export default function TypescriptToJsonSchema() {
  const transformer = useCallback(async ({ value }) => {
    return (await convert({
      type: "typescript-to-json-schema",
      value
    })) as string;
  }, []);

  return (
    <ConversionPanel
      transformer={transformer}
      editorTitle="TypeScript"
      editorLanguage="typescript"
      editorDefaultValue="typeScriptInterface"
      resultTitle="JSON Schema"
      resultLanguage={"json"}
      resultEditorProps={{
        topNotifications: () => (
          <Alert
            backgroundColor="#e7f7ff"
            title={convertNotice}
          />
        )
      }}
    />
  );
}
