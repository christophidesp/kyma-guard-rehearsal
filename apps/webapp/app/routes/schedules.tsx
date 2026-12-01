import { useMemo, useState } from 'react';
import { NavBar, PageTitle } from '~/components/primitives/PageHeader';
import { PageBody, PageContainer } from '~/components/primitives/PageLayout';
import { Table, TableBody, TableCell, TableCellMenu, TableHeader, TableHeaderCell, TableRow, TableBlankRow, type SortDirection } from '~/components/primitives/Table';
import { PopoverMenuItem } from '~/components/primitives/Popover';
import { taskList } from '~/data';

const schedules = taskList.map((t, i) => ({ id: `sched_${i}`, task: t.id, cron: ['0 * * * *', '*/15 * * * *', '0 3 * * *'][i % 3], next: `${(i + 1) * 7} min` }));

export default function Schedules() {
  const [sort, setSort] = useState<SortDirection>('asc');
  const rows = useMemo(() => [...schedules].sort((a, b) => (sort === 'asc' ? 1 : -1) * a.task.localeCompare(b.task)), [sort]);
  return (
    <PageContainer>
      <NavBar><PageTitle title="Schedules" /></NavBar>
      <PageBody>
        <Table variant="bright">
          <TableHeader>
            <TableRow>
              <TableHeaderCell sortable sortDirection={sort} onSort={() => setSort(sort === 'asc' ? 'desc' : 'asc')}>Task</TableHeaderCell>
              <TableHeaderCell>Schedule</TableHeaderCell>
              <TableHeaderCell alignment="right">Next run</TableHeaderCell>
              <TableHeaderCell><span className="sr-only">Actions</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && <TableBlankRow colSpan={4}>No schedules yet.</TableBlankRow>}
            {rows.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.task}</TableCell>
                <TableCell><span className="font-mono text-xs">{s.cron}</span></TableCell>
                <TableCell alignment="right">{s.next}</TableCell>
                <TableCellMenu label={`Actions for ${s.task}`}>
                  <PopoverMenuItem title="Pause schedule" />
                  <PopoverMenuItem title="Delete schedule" variant="danger" />
                </TableCellMenu>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PageBody>
    </PageContainer>
  );
}
