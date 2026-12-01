export function Input({ id, value, onChange, placeholder, type = 'text' }: { id?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: 'text' | 'number' }) {
  return <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
    className="w-full border border-grid-bright bg-background-dimmed px-2 py-1.5 text-sm text-text-bright placeholder:text-text-faint focus:border-accent-fill focus:outline-none" />;
}

export function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return <label htmlFor={htmlFor} className="text-xs font-medium text-text-dimmed">{children}</label>;
}
