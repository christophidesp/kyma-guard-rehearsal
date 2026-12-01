import { useParams } from 'react-router-dom';
import { NavBar, PageTitle } from '~/components/primitives/PageHeader';
import { PageBody, PageContainer } from '~/components/primitives/PageLayout';
import { ResizablePanel, ResizablePanelGroup } from '~/components/primitives/Resizable';
import { Header2, Paragraph } from '~/components/primitives/Paragraph';
import { RunStatusBadge } from '~/components/primitives/Badge';
import { formatDuration, runs } from '~/data';

export default function RunDetail() {
  const { id } = useParams();
  const run = runs.find((r) => r.id === id);
  if (!run) return <PageContainer><NavBar><PageTitle title="Run not found" /></NavBar></PageContainer>;
  return (
    <PageContainer>
      <NavBar><PageTitle title={run.id} /></NavBar>
      <PageBody scrollable={false}>
        <ResizablePanelGroup>
          <ResizablePanel defaultSize={65}>
            <div className="p-4"><Header2>Trace</Header2><Paragraph variant="small/dimmed">{run.task} ran for {formatDuration(run.durationMs)}.</Paragraph></div>
          </ResizablePanel>
          <ResizablePanel defaultSize={35}>
            <div className="space-y-2 p-4">
              <Header2>Details</Header2>
              <RunStatusBadge status={run.status} />
              <Paragraph variant="small/dimmed">Machine {run.machine}</Paragraph>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </PageBody>
    </PageContainer>
  );
}
