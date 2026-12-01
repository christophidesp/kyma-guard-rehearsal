export function PopoverMenuItem({ title, onClick, variant = 'default' }: { title: string; onClick?: () => void; variant?: 'default' | 'danger' }) {
  return (
    <button type="button" onClick={onClick}
      className={variant === 'danger' ? 'block w-full px-3 py-1.5 text-left text-error hover:bg-background-hover' : 'block w-full px-3 py-1.5 text-left text-text-bright hover:bg-background-hover'}>
      {title}
    </button>
  );
}
