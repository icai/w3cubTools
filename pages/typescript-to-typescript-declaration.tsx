import ConversionPanel from "@components/ConversionPanel";
import * as React from "react";
import { useCallback } from "react";
import convert, { convertNotice } from "@utils/convert";
import { Alert } from "evergreen-ui";

export default function TypescriptToTypescriptDeclaration() {
  const transformer = useCallback(
    ({ value }) =>
      convert({
        type: "typescript-to-typescript-declaration",
        value
      }),
    []
  );

  return (
    <ConversionPanel
      transformer={transformer}
      editorTitle="TypeScript"
      editorLanguage="typescript"
      resultTitle="TypeScript"
      resultLanguage="typescript"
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
