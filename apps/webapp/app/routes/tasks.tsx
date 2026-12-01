import { NavBar, PageTitle } from '~/components/primitives/PageHeader';
import { PageBody, PageContainer } from '~/components/primitives/PageLayout';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '~/components/primitives/Table';
import { taskList } from '~/data';

export default function Tasks() {
  return (
    <PageContainer>
      <NavBar><PageTitle title="Tasks" /></NavBar>
      <PageBody>
        <Table variant="dimmed">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Task</TableHeaderCell>
              <TableHeaderCell>File</TableHeaderCell>
              <TableHeaderCell>Queue</TableHeaderCell>
              <TableHeaderCell alignment="right">Runs (24h)</TableHeaderCell>
              <TableHeaderCell alignment="right">Failures (24h)</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {taskList.map((t) => (
              <TableRow key={t.id}>
                <TableCell>{t.id}</TableCell>
                <TableCell><span className="font-mono text-xs text-text-dimmed">{t.file}</span></TableCell>
                <TableCell>{t.queue}</TableCell>
                <TableCell alignment="right">{t.runs24h}</TableCell>
                <TableCell alignment="right">{t.failures24h}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PageBody>
    </PageContainer>
  );
}
