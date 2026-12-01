import { NavBar, PageTitle } from '~/components/primitives/PageHeader';
import { PageBody, PageContainer } from '~/components/primitives/PageLayout';
import { ResizablePanel, ResizablePanelGroup } from '~/components/primitives/Resizable';
import { taskList } from '~/data';

export default function Usage() {
  return (
    <PageContainer>
      <NavBar><PageTitle title="Usage" /></NavBar>
      <PageBody scrollable={false}>
        <ResizablePanelGroup>
          <ResizablePanel defaultSize={50}>
            <table className="w-full text-sm">
              <tbody>{taskList.map((t) => <tr key={t.id}><td className="px-3 py-2">{t.id}</td><td className="px-3 py-2 text-right">{t.runs24h}</td></tr>)}</tbody>
            </table>
          </ResizablePanel>
          <ResizablePanel defaultSize={25}><div className="p-4 text-sm">Compute</div></ResizablePanel>
          <ResizablePanel defaultSize={25}><div className="p-4 text-sm">Costs</div></ResizablePanel>
        </ResizablePanelGroup>
      </PageBody>
    </PageContainer>
  );
}
