import { type ReactNode } from 'react';

export function PageContainer({ children }: { children: ReactNode }) {
  return <div className="flex h-screen flex-col bg-background-deep">{children}</div>;
}

export function PageBody({ children, scrollable = true }: { children: ReactNode; scrollable?: boolean }) {
  return <main className={scrollable ? 'flex-1 overflow-y-auto p-4' : 'flex min-h-0 flex-1 flex-col'}>{children}</main>;
}

export function MainCenteredContainer({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-lg py-8">{children}</div>;
}
