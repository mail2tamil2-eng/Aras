import * as React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ClockIcon,
  Input,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { daysBetween, formatDate } from '../shared/format';
import { MyStatusChip } from './StatusChips';
import { useMySurveys, useSurveyStore, type MySurvey } from './store';

type Filter = 'all' | 'open' | 'in-progress' | 'completed';
const FILTERS: { value: Filter; label: string; match: (m: MySurvey) => boolean }[] = [
  { value: 'all', label: 'All', match: () => true },
  { value: 'open', label: 'To do', match: (m) => m.status === 'to-do' || m.status === 'upcoming' },
  { value: 'in-progress', label: 'In progress', match: (m) => m.status === 'in-progress' },
  { value: 'completed', label: 'Completed', match: (m) => m.status === 'completed' || m.status === 'missed' },
];

// ARAS rule: one primary button per view, so every card action is secondary.
// Open work first, then upcoming, then finished.
const ORDER = { 'in-progress': 0, 'to-do': 1, upcoming: 2, completed: 3, missed: 4 } as const;

function dueText({ survey, status }: MySurvey) {
  if (status === 'upcoming') return `Opens ${formatDate(survey.start)}`;
  if (status === 'completed') return 'Thanks for your answers';
  if (status === 'missed') return `Closed ${formatDate(survey.end)}`;
  const d = daysBetween(new Date(), new Date(survey.end));
  return d <= 0 ? 'Closes today' : d === 1 ? 'Closes tomorrow' : `Closes in ${d} days, ${formatDate(survey.end)}`;
}

export function MySurveysPage() {
  const { state, reload } = useSurveyStore();
  const mine = useMySurveys();
  const [filter, setFilter] = React.useState<Filter>('all');
  const [query, setQuery] = React.useState('');

  const counts = Object.fromEntries(FILTERS.map((f) => [f.value, mine.filter(f.match).length])) as Record<Filter, number>;
  const q = query.trim().toLowerCase();
  const list = mine
    .filter(FILTERS.find((f) => f.value === filter)!.match)
    .filter((m) => !q || `${m.survey.title} ${m.survey.description}`.toLowerCase().includes(q))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.survey.end.localeCompare(b.survey.end));

  return (
    <>
      <PageHeader
        title="My surveys"
        description="Surveys your learning team has sent you. Your answers help plan the right training."
        breadcrumbs={[{ label: 'Learning' }, { label: 'My surveys' }]}
      />
      <Tabs
        kind="pill"
        value={filter}
        onValueChange={(v) => setFilter(v as Filter)}
        className="flex flex-col gap-[var(--aras-space-lg)]"
      >
        <div className="flex flex-col gap-[var(--aras-space-md)] md:flex-row md:items-end md:justify-between">
          <TabsList aria-label="Filter surveys" className="flex-wrap">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
                {state === 'ready' && <span className="ml-1 tabular-nums text-fg-secondary">{counts[f.value]}</span>}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="md:w-72">
            <Input
              label="Search surveys"
              hideLabel
              type="search"
              placeholder="Search surveys"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        {FILTERS.map((f) => (
          <TabsContent key={f.value} value={f.value}>
            {state === 'loading' ? (
              <div
                className="grid gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3"
                aria-busy="true"
                aria-label="Loading surveys"
              >
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-52 rounded-card" />
                ))}
              </div>
            ) : state === 'error' ? (
              <EmptyState
                headingLevel="h2"
                title="Your surveys could not load"
                description="Check your connection and try again."
                secondaryAction={{ label: 'Try again', onClick: reload }}
              />
            ) : list.length === 0 ? (
              <EmptyState
                headingLevel="h2"
                title={q ? 'No surveys match your search' : filter === 'all' ? 'No surveys yet' : 'Nothing here'}
                description={q ? 'Try a different word.' : 'When your learning team sends you a survey, it shows here.'}
                secondaryAction={q ? { label: 'Clear search', onClick: () => setQuery('') } : undefined}
              />
            ) : (
              <ul className="grid gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
                {list.map((m) => (
                  <li key={m.survey.id} className="flex">
                    <SurveyCard item={m} />
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}

function SurveyCard({ item }: { item: MySurvey }) {
  const { survey, status, answered } = item;
  const total = survey.questions.length;
  const minutes = Math.max(1, Math.round(total * 0.5));
  const urgent = status === 'to-do' || status === 'in-progress' ? daysBetween(new Date(), new Date(survey.end)) <= 4 : false;
  const action =
    status === 'completed'
      ? { label: 'View my answers', href: `#/surveys/${survey.id}/response`, variant: 'secondary' as const }
      : status === 'in-progress'
        ? { label: 'Continue', href: `#/surveys/${survey.id}/take`, variant: 'secondary' as const }
        : status === 'to-do'
          ? { label: 'Start survey', href: `#/surveys/${survey.id}/take`, variant: 'secondary' as const }
          : null;

  return (
    <Card className="flex w-full flex-col">
      <CardHeader className="gap-[var(--aras-space-xs)]">
        <div className="flex flex-wrap items-center gap-[var(--aras-space-xs)]">
          <MyStatusChip status={status} />
          {survey.anonymous && <span className="text-caption text-fg-secondary">Anonymous</span>}
        </div>
        <CardTitle as="h2" className="text-h4">
          {survey.title}
        </CardTitle>
        <CardDescription>{survey.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col gap-[var(--aras-space-2xs)] text-small text-fg-secondary">
        <p>
          {total} {total === 1 ? 'question' : 'questions'} · about {minutes} min
          {status === 'in-progress' && ` · ${answered} answered`}
        </p>
        <p className={urgent ? 'flex items-center gap-1 font-medium text-warning-fg' : 'flex items-center gap-1'}>
          <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
          {dueText(item)}
        </p>
      </CardContent>
      {action && (
        <CardFooter>
          <Button variant={action.variant} fullWidth asChild>
            <a href={action.href}>
              {action.label}
              <span className="sr-only">: {survey.title}</span>
            </a>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
