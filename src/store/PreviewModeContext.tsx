import { createContext, useContext, type ReactNode } from "react";

const PreviewModeContext = createContext(false);

export function PreviewModeProvider({
  children,
  enabled = false,
}: {
  children: ReactNode;
  enabled?: boolean;
}) {
  return (
    <PreviewModeContext.Provider value={enabled}>
      {children}
    </PreviewModeContext.Provider>
  );
}

export function usePreviewMode() {
  return useContext(PreviewModeContext);
}
