import * as React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DownloadIcon,
  PencilIcon,
  Progress,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@tamilarasan/aras-ui';
import { DataTable, EmptyState, PageHeader, StatsCard, type DataTableColumn } from '@tamilarasan/aras-patterns';
import { Callout } from '../shared/Callout';
import { daysBetween, formatDate, formatDateTime } from '../shared/format';
import { DetailSkeleton } from '../training/NotFound';
import { audienceSummary } from './AdminSurveysPage';
import { AnswerList, formatAnswer } from './AnswerList';
import { LEARNERS, audienceMembers } from './sampleData';
import { SurveyStatusChip } from './StatusChips';
import { useSurveyStore } from './store';
import { QUESTION_TYPES, surveyStatus, type Question, type Survey, type SurveyResponse } from './types';

const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
const nameOf = (r: SurveyResponse) =>
  r.learnerId ? (LEARNERS.find((l) => l.id === r.learnerId)?.name ?? 'Unknown learner') : `Anonymous (${r.anonId})`;

function exportCsv(s: Survey) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const head = ['Respondent', 'Submitted', ...s.questions.map((q) => q.title)];
  const lines = s.responses.map((r) => [
    nameOf(r),
    formatDateTime(r.submittedAt),
    ...s.questions.map((q) => formatAnswer(q, r.answers[q.id])),
  ]);
  const blob = new Blob([[head, ...lines].map((l) => l.map(esc).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${s.id}-responses.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function SurveyResultsPage({ id }: { id: string }) {
  const { state, surveys, reload } = useSurveyStore();
  const [viewing, setViewing] = React.useState<SurveyResponse | null>(null);
  const opener = React.useRef<HTMLElement | null>(null);

  if (state === 'loading') return <DetailSkeleton />;
  if (state === 'error')
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="Results could not load"
        description="Check your connection and try again."
        secondaryAction={{ label: 'Try again', onClick: reload }}
      />
    );
  const survey = surveys.find((s) => s.id === id);
  if (!survey)
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="Survey not found"
        description="It may have been deleted."
        primaryAction={{ label: 'Back to surveys', href: '#/admin/surveys' }}
      />
    );

  const status = surveyStatus(survey);
  const invited = audienceMembers(survey.audience).length;
  const count = survey.responses.length;
  const rate = pct(count, invited);
  const daysLeft = survey.end ? daysBetween(new Date(), new Date(survey.end)) : 0;

  const columns: DataTableColumn<SurveyResponse>[] = [
    { key: 'who', header: 'Respondent', accessor: nameOf, cell: (r) => <span className="font-medium text-fg">{nameOf(r)}</span> },
    {
      key: 'at',
      header: 'Submitted',
      accessor: (r) => r.submittedAt,
      cell: (r) => <span className="whitespace-nowrap">{formatDateTime(r.submittedAt)}</span>,
    },
    {
      key: 'answered',
      header: 'Answered',
      align: 'right',
      accessor: (r) => Object.keys(r.answers).length,
      cell: (r) => `${Object.keys(r.answers).length} of ${survey.questions.length}`,
    },
  ];

  return (
    <>
      <PageHeader
        title={survey.title}
        description={survey.description}
        breadcrumbs={[{ label: 'Admin' }, { label: 'Surveys', href: '#/admin/surveys' }, { label: survey.id }]}
        meta={[
          { label: 'Status', value: <SurveyStatusChip status={status} /> },
          {
            label: 'Open',
            value: survey.start && survey.end ? `${formatDate(survey.start)} – ${formatDate(survey.end)}` : 'No dates',
          },
          { label: 'Audience', value: audienceSummary(survey.audience) },
          { label: 'Answers', value: survey.anonymous ? 'Anonymous' : 'Named' },
        ]}
        actions={
          <>
            <Button variant="secondary" leftIcon={<PencilIcon />} asChild>
              <a href={`#/admin/surveys/${survey.id}/edit`}>Edit survey</a>
            </Button>
            <Button variant="secondary" leftIcon={<DownloadIcon />} disabled={!count} onClick={() => exportCsv(survey)}>
              Export CSV
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-[var(--aras-space-md)] lg:grid-cols-4">
        <StatsCard label="Responses" value={String(count)} comparison={`of ${invited} invited`} />
        <StatsCard label="Response rate" value={`${rate}%`} layout="ring" percent={rate} />
        <StatsCard
          label="Questions"
          value={String(survey.questions.length)}
          comparison={`${survey.questions.filter((q) => q.required).length} required`}
        />
        <StatsCard
          label={status === 'scheduled' ? 'Opens in' : 'Time left'}
          value={
            status === 'closed'
              ? 'Closed'
              : status === 'scheduled'
                ? `${daysBetween(new Date(), new Date(survey.start))} days`
                : `${Math.max(daysLeft, 0)} days`
          }
          comparison={survey.end ? `Closes ${formatDate(survey.end)}` : undefined}
        />
      </div>

      {status === 'scheduled' ? (
        <EmptyState
          headingLevel="h2"
          title="No responses yet"
          description={`The survey opens on ${formatDate(survey.start)}. Results show here as people answer.`}
        />
      ) : (
        <Tabs defaultValue="summary">
          <TabsList aria-label="Results views">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="responses">Responses ({count})</TabsTrigger>
          </TabsList>
          <TabsContent value="summary" className="flex flex-col gap-[var(--aras-space-md)] pt-[var(--aras-space-md)]">
            {count === 0 ? (
              <EmptyState headingLevel="h2" title="No responses yet" description="Results show here as people answer." />
            ) : (
              survey.questions.map((q, i) => <QuestionSummary key={q.id} index={i} question={q} responses={survey.responses} />)
            )}
          </TabsContent>
          <TabsContent value="responses" className="pt-[var(--aras-space-md)]">
            {survey.anonymous && (
              <Callout title="Anonymous survey" className="mb-[var(--aras-space-md)]">
                You see each answer set, but not who gave it.
              </Callout>
            )}
            <DataTable
              caption="Responses"
              columns={columns}
              rows={[...survey.responses].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))}
              getRowId={(r) => r.id}
              getRowLabel={nameOf}
              selectable={false}
              pageSize={10}
              searchPlaceholder="Search respondents"
              emptyTitle="No responses yet"
              rowActions={(r) => (
                <Button
                  size="sm"
                  variant="tertiary"
                  onClick={(e) => {
                    opener.current = e.currentTarget;
                    setViewing(r);
                  }}
                >
                  View<span className="sr-only"> answers from {nameOf(r)}</span>
                </Button>
              )}
            />
          </TabsContent>
        </Tabs>
      )}

      <Sheet open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <SheetContent
          side="right"
          onCloseAutoFocus={(e) => {
            // The sheet opens without a SheetTrigger, so return focus to the row's View button.
            e.preventDefault();
            opener.current?.focus();
          }}
        >
          {viewing && (
            <>
              <SheetHeader>
                <SheetTitle>{nameOf(viewing)}</SheetTitle>
                <SheetDescription>Submitted {formatDateTime(viewing.submittedAt)}</SheetDescription>
              </SheetHeader>
              <SheetBody>
                <AnswerList questions={survey.questions} answers={viewing.answers} />
              </SheetBody>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function QuestionSummary({ question: q, index, responses }: { question: Question; index: number; responses: SurveyResponse[] }) {
  const answers = responses
    .map((r) => r.answers[q.id])
    .filter((a) => a !== undefined && a !== '' && !(Array.isArray(a) && !a.length));
  const typeLabel = QUESTION_TYPES.find((t) => t.type === q.type)?.label;
  const headingId = `q-${q.id}-summary`;

  let body: React.ReactNode;
  if (answers.length === 0) {
    body = <p className="text-body text-fg-secondary">Nobody answered this question.</p>;
  } else if (q.type === 'rating') {
    const scale = q.scale ?? 5;
    const nums = answers.map(Number);
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    body = (
      <div className="flex flex-col gap-[var(--aras-space-md)]">
        <p className="text-body text-fg">
          Average <span className="text-h3 font-semibold">{avg.toFixed(1)}</span>{' '}
          <span className="text-fg-secondary">out of {scale}</span>
        </p>
        <Bars
          rows={Array.from({ length: scale }, (_, i) => [String(scale - i), nums.filter((n) => n === scale - i).length])}
          total={answers.length}
        />
      </div>
    );
  } else if (q.options) {
    const flat = answers.flatMap((a) => (Array.isArray(a) ? a : [a]));
    const rows = q.options.map((o) => [o, flat.filter((a) => a === o).length] as [string, number]);
    body = (
      <div className="flex flex-col gap-[var(--aras-space-sm)]">
        <Bars rows={rows} total={answers.length} />
        {q.type === 'multiple' && (
          <p className="text-caption text-fg-secondary">People could pick more than one, so totals can pass 100%.</p>
        )}
      </div>
    );
  } else {
    // Group identical answers so repeated themes stand out.
    const groups = new Map<string, number>();
    answers.forEach((a) => {
      const t = formatAnswer(q, a);
      groups.set(t, (groups.get(t) ?? 0) + 1);
    });
    const sorted = [...groups].sort((x, y) => y[1] - x[1]);
    body = (
      <ul
        tabIndex={0}
        aria-label={`Answers to question ${index + 1}`}
        className="flex max-h-72 flex-col divide-y divide-border overflow-y-auto rounded-control focus-visible:outline-2 focus-visible:outline-focus"
      >
        {sorted.map(([t, n]) => (
          <li
            key={t}
            className="flex items-start justify-between gap-[var(--aras-space-md)] py-[var(--aras-space-xs)] text-body text-fg"
          >
            <span>{t}</span>
            {n > 1 && (
              <span className="shrink-0 text-small tabular-nums text-fg-secondary">
                {n}
                <span className="sr-only"> people</span>
                <span aria-hidden="true"> ×</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Card aria-labelledby={headingId}>
      <CardHeader>
        <CardTitle as="h2" id={headingId} className="text-h4">
          {index + 1}. {q.title}
        </CardTitle>
        <CardDescription>
          {typeLabel} · {answers.length} of {responses.length} answered{q.required ? '' : ' · Optional'}
        </CardDescription>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}

function Bars({ rows, total }: { rows: [string, number][]; total: number }) {
  return (
    <ul className="flex flex-col gap-[var(--aras-space-sm)]">
      {rows.map(([label, n]) => (
        <li
          key={label}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[var(--aras-space-md)] gap-y-[var(--aras-space-2xs)] sm:grid-cols-[minmax(8rem,14rem)_minmax(0,1fr)_6rem]"
        >
          <span className="text-small text-fg">{label}</span>
          <span className="text-small tabular-nums text-fg-secondary sm:order-last sm:text-end">
            {n} · {pct(n, total)}%
          </span>
          <Progress
            value={n}
            max={total}
            size="sm"
            showValue={false}
            aria-label={`${label}: ${n} of ${total}`}
            className="col-span-2 sm:col-span-1"
          />
        </li>
      ))}
    </ul>
  );
}
