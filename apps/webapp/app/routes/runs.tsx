import { useMemo, useState } from 'react';
import { NavBar, PageAccessories, PageTitle } from '~/components/primitives/PageHeader';
import { PageBody, PageContainer } from '~/components/primitives/PageLayout';
import { Table, TableBody, TableCell, TableCellMenu, TableHeader, TableHeaderCell, TableRow, TableBlankRow, type SortDirection } from '~/components/primitives/Table';
import { PopoverMenuItem } from '~/components/primitives/Popover';
import { RunStatusBadge } from '~/components/primitives/Badge';
import { PaginationControls } from '~/components/primitives/Pagination';
import { LinkButton } from '~/components/primitives/Buttons';
import { formatDuration, formatTime, runs } from '~/data';

const PAGE = 15;

export default function Runs() {
  const [sort, setSort] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);
  const [taskWidth, setTaskWidth] = useState(220);
  const sorted = useMemo(() => [...runs].sort((a, b) => (sort === 'asc' ? 1 : -1) * a.startedAt.localeCompare(b.startedAt)), [sort]);
  const shown = sorted.slice((page - 1) * PAGE, page * PAGE);

  return (
    <PageContainer>
      <NavBar>
        <PageTitle title="Runs" />
        <PageAccessories><LinkButton variant="secondary/small" to="/tasks">Tasks</LinkButton></PageAccessories>
      </NavBar>
      <PageBody>
        <Table variant="bright">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Run</TableHeaderCell>
              <TableHeaderCell width={taskWidth} onResize={setTaskWidth}>Task</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell sortable sortDirection={sort} onSort={() => setSort(sort === 'asc' ? 'desc' : 'asc')}>Started</TableHeaderCell>
              <TableHeaderCell alignment="right">Duration</TableHeaderCell>
              <TableHeaderCell><span className="sr-only">Actions</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && <TableBlankRow colSpan={6}>No runs yet.</TableBlankRow>}
            {shown.map((r) => (
              <TableRow key={r.id} to={`/runs/${r.id}`}>
                <TableCell to={`/runs/${r.id}`}><span className="font-mono text-xs">{r.id}</span></TableCell>
                <TableCell>{r.task}</TableCell>
                <TableCell><RunStatusBadge status={r.status} /></TableCell>
                <TableCell>{formatTime(r.startedAt)}</TableCell>
                <TableCell alignment="right">{formatDuration(r.durationMs)}</TableCell>
                <TableCellMenu label={`Actions for ${r.id}`}>
                  <PopoverMenuItem title="Replay run" />
                  <PopoverMenuItem title="Cancel run" variant="danger" />
                </TableCellMenu>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationControls page={page} pages={Math.ceil(runs.length / PAGE)} onPage={setPage} />
      </PageBody>
    </PageContainer>
  );
}
