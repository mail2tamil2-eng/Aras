import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { CURRENT_USER } from '../training/store';
import { MyLearningGrid } from './MyLearningGrid';
import { ProgressTiles } from './learnerWidgets';
import { CardSkeletons, SectionHeading } from './parts';
import { useDashboardLoad } from './store';

export function LearnerHomePage() {
  const { state, reload } = useDashboardLoad();
  const firstName = CURRENT_USER.name.split(' ')[0];

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Pick up where you left off, and see what is due soon."
      breadcrumbs={[{ label: 'Learning' }, { label: 'Home' }]}
      actions={state === 'ready' ? <ProgressTiles /> : undefined}
    />
  );

  if (state === 'error')
    return (
      <>
        {header}
        <EmptyState
          size="lg"
          headingLevel="h2"
          title="Your home page could not load"
          description="Check your connection and try again."
          secondaryAction={{ label: 'Try again', onClick: reload }}
        />
      </>
    );
  if (state === 'loading')
    return (
      <>
        {header}
        <div
          className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-busy="true"
          aria-label="Loading your home page"
        >
          <CardSkeletons count={6} className="h-72" />
        </div>
      </>
    );

  return (
    <>
      {header}
      <SectionHeading title="My learning" />
      <MyLearningGrid />
    </>
  );
}
