import { useState } from 'react';
import { NavBar, PageTitle } from '~/components/primitives/PageHeader';
import { MainCenteredContainer, PageBody, PageContainer } from '~/components/primitives/PageLayout';
import { Input, Label } from '~/components/primitives/Input';
import { Checkbox } from '~/components/primitives/Checkbox';
import { Button } from '~/components/primitives/Buttons';
import { Paragraph } from '~/components/primitives/Paragraph';

export default function Settings() {
  const [name, setName] = useState('relay-production');
  const [alerts, setAlerts] = useState(true);
  return (
    <PageContainer>
      <NavBar><PageTitle title="Project settings" /></NavBar>
      <PageBody>
        <MainCenteredContainer>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-1"><Label htmlFor="name">Project name</Label><Input id="name" value={name} onChange={setName} /></div>
            <Checkbox checked={alerts} onChange={setAlerts} label="Email me when a run fails" />
            <Paragraph variant="small/dimmed">Changes apply to new runs.</Paragraph>
            <Button variant="primary/small" type="submit">Save</Button>
          </form>
        </MainCenteredContainer>
      </PageBody>
    </PageContainer>
  );
}
