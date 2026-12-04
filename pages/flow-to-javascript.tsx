import ConversionPanel from "@components/ConversionPanel";
import * as React from "react";
import { useCallback } from "react";
import convert, { convertNotice } from "@utils/convert";
import { Alert } from "evergreen-ui";

export default function FlowToJavascript() {
  const transformer = useCallback(
    ({ value }) => convert({ type: "flow-to-javascript", value }),
    []
  );

  return (
    <ConversionPanel
      transformer={transformer}
      editorTitle="Flow"
      editorLanguage="plaintext"
      editorDefaultValue="flow"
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
