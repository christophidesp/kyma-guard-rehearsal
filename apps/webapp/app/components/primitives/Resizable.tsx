import { type ReactNode } from 'react';

export function ResizablePanelGroup({ children }: { children: ReactNode }) {
  return <div className="flex min-h-0 flex-1 divide-x divide-grid-bright">{children}</div>;
}

export function ResizablePanel({ children, defaultSize = 50 }: { children: ReactNode; defaultSize?: number }) {
  return <div className="min-w-0 overflow-auto" style={{ flexBasis: `${defaultSize}%` }}>{children}</div>;
}
