import { Button } from './Buttons';

export function PaginationControls({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  return (
    <div className="flex items-center justify-end gap-2 py-2 text-xs text-text-dimmed">
      <Button variant="tertiary/small" onClick={() => onPage(page - 1)} disabled={page <= 1}>Previous</Button>
      <span>Page {page} of {pages}</span>
      <Button variant="tertiary/small" onClick={() => onPage(page + 1)} disabled={page >= pages}>Next</Button>
    </div>
  );
}
