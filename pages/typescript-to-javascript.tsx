import ConversionPanel from "@components/ConversionPanel";
import * as React from "react";
import { useCallback } from "react";
import convert, { convertNotice } from "@utils/convert";
import { Alert } from "evergreen-ui";

export default function TypescriptToJavascript() {
  const transformer = useCallback(
    ({ value }) => convert({ type: "typescript-to-javascript", value }),
    []
  );

  return (
    <ConversionPanel
      transformer={transformer}
      editorTitle="TypeScript"
      editorLanguage="typescript"
      editorDefaultValue="typescript"
      resultTitle="JavaScript"
      resultLanguage={"javascript"}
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
