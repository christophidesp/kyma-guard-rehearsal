import { type ReactNode } from 'react';

export function NavBar({ children }: { children: ReactNode }) {
  return <div className="flex h-11 items-center justify-between border-b border-grid-bright px-4">{children}</div>;
}

export function PageTitle({ title }: { title: string }) {
  return <h1 className="text-sm font-medium text-text-bright">{title}</h1>;
}

export function PageAccessories({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}
