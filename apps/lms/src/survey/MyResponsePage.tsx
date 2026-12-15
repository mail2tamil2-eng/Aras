import { Button, Card, CardContent, CardHeader, CardTitle } from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { Callout } from '../shared/Callout';
import { formatDate, formatDateTime } from '../shared/format';
import { DetailSkeleton } from '../training/NotFound';
import { AnswerList } from './AnswerList';
import { myResponse, useSurveyStore } from './store';

export function MyResponsePage({ id }: { id: string }) {
  const { state, surveys, reload } = useSurveyStore();
  if (state === 'loading') return <DetailSkeleton />;
  if (state === 'error')
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="Your answers could not load"
        description="Check your connection and try again."
        secondaryAction={{ label: 'Try again', onClick: reload }}
      />
    );
  const survey = surveys.find((s) => s.id === id);
  const response = survey && myResponse(survey);
  if (!survey || !response)
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="No answers found"
        description="You have not submitted this survey yet."
        primaryAction={{ label: 'Back to my surveys', href: '#/surveys' }}
      />
    );

  return (
    <>
      <PageHeader
        title={survey.title}
        breadcrumbs={[{ label: 'Learning' }, { label: 'My surveys', href: '#/surveys' }, { label: 'My answers' }]}
        meta={[{ label: 'Submitted', value: formatDateTime(response.submittedAt) }]}
        actions={
          <Button variant="secondary" asChild>
            <a href="#/surveys">Back to my surveys</a>
          </Button>
        }
      />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-[var(--aras-space-lg)]">
        <Callout intent="success" title="Thank you, your answers are in">
          {survey.anonymous
            ? 'This survey is anonymous. Admins cannot see who gave these answers.'
            : `Your learning team uses them to plan training. The survey ${new Date(survey.end) > new Date() ? 'closes' : 'closed'} on ${formatDate(survey.end)}.`}
        </Callout>
        <Card>
          <CardHeader>
            <CardTitle as="h2">Your answers</CardTitle>
          </CardHeader>
          <CardContent>
            <AnswerList questions={survey.questions} answers={response.answers} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
