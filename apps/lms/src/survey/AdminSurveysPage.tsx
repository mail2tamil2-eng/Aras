import * as React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  MoreHorizontalIcon,
  PlusIcon,
  Progress,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from '@tamilarasan/aras-ui';
import { DataTable, EmptyState, PageHeader, StatsCard, type DataTableColumn } from '@tamilarasan/aras-patterns';
import { go } from '../router';
import { formatDate } from '../shared/format';
import { audienceMembers } from './sampleData';
import { SurveyStatusChip } from './StatusChips';
import { useSurveyStore } from './store';
import { STATUS_LABEL, surveyStatus, type Audience, type Survey, type SurveyStatus } from './types';

export function audienceSummary(a: Audience) {
  if (a.all) return 'All learners';
  const parts = [
    a.cohorts.length && `${a.cohorts.length} cohort${a.cohorts.length > 1 ? 's' : ''}`,
    a.departments.length && `${a.departments.length} department${a.departments.length > 1 ? 's' : ''}`,
    a.designations.length && `${a.designations.length} designation${a.designations.length > 1 ? 's' : ''}`,
    a.learners.length && `${a.learners.length} ${a.learners.length > 1 ? 'people' : 'person'}`,
  ].filter(Boolean);
  if (parts.length === 1 && a.cohorts.length === 1) return a.cohorts[0]!;
  if (parts.length === 1 && a.departments.length === 1) return a.departments[0]!;
  if (parts.length === 1 && a.designations.length === 1) return `${a.designations[0]}s`;
  return parts.length ? parts.join(', ') : 'No audience yet';
}

type Row = Survey & { status: SurveyStatus; statusLabel: string; invited: number };

const ORDER: SurveyStatus[] = ['active', 'scheduled', 'draft', 'closed'];

function dates(r: Row) {
  if (!r.start || !r.end) return <span className="text-fg-secondary">Not set</span>;
  return <span className="whitespace-nowrap">{`${formatDate(r.start)} – ${formatDate(r.end)}`}</span>;
}

export function AdminSurveysPage() {
  const { state, reload, surveys, templates, remove, duplicate } = useSurveyStore();
  const toast = useToast();
  const [toDelete, setToDelete] = React.useState<Row | null>(null);

  const rows: Row[] = React.useMemo(
    () =>
      surveys
        .map((s) => {
          const status = surveyStatus(s);
          return { ...s, status, statusLabel: STATUS_LABEL[status], invited: audienceMembers(s.audience).length };
        })
        .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.createdOn.localeCompare(a.createdOn)),
    [surveys],
  );
  const count = (s: SurveyStatus) => rows.filter((r) => r.status === s).length;
  const totalResponses = rows.reduce((n, r) => n + r.responses.length, 0);

  const columns: DataTableColumn<Row>[] = [
    {
      key: 'title',
      header: 'Survey',
      accessor: (r) => `${r.title} ${r.description} ${r.id}`,
      cell: (r) => (
        <div className="flex min-w-56 flex-col gap-[var(--aras-space-2xs)]">
          <a
            href={r.status === 'draft' ? `#/admin/surveys/${r.id}/edit` : `#/admin/surveys/${r.id}`}
            className="font-medium text-link underline-offset-2 hover:underline"
          >
            {r.title}
          </a>
          <span className="text-caption text-fg-secondary">
            {r.questions.length} question{r.questions.length === 1 ? '' : 's'} · {r.id}
          </span>
        </div>
      ),
    },
    { key: 'statusLabel', header: 'Status', cell: (r) => <SurveyStatusChip status={r.status} /> },
    {
      key: 'audience',
      header: 'Audience',
      accessor: (r) => audienceSummary(r.audience),
      cell: (r) => audienceSummary(r.audience),
    },
    {
      key: 'responses',
      header: 'Responses',
      accessor: (r) => r.responses.length,
      cell: (r) =>
        r.status === 'draft' || r.status === 'scheduled' ? (
          <span className="text-fg-secondary">–</span>
        ) : (
          <div className="min-w-32">
            <Progress
              size="sm"
              value={r.responses.length}
              max={Math.max(1, r.invited)}
              showValue="fraction"
              aria-label={`${r.responses.length} of ${r.invited} responded`}
            />
          </div>
        ),
    },
    { key: 'dates', header: 'Open dates', accessor: (r) => (r.start ? formatDate(r.start) : ''), cell: dates },
  ];

  return (
    <>
      <PageHeader
        title="Surveys"
        description="Create surveys, send them to learners and see the results."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Surveys' }]}
        actions={
          <Button leftIcon={<PlusIcon />} onClick={() => go('/admin/surveys/new')}>
            New survey
          </Button>
        }
      />
      <Tabs defaultValue="surveys">
        <TabsList aria-label="Survey views">
          <TabsTrigger value="surveys">Surveys</TabsTrigger>
          <TabsTrigger value="templates">Templates ({templates.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="surveys" className="flex flex-col gap-[var(--aras-space-lg)] pt-[var(--aras-space-lg)]">
          <div className="grid grid-cols-2 gap-[var(--aras-space-md)] xl:grid-cols-4">
            {state === 'loading'
              ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-card" />)
              : [
                  <StatsCard key="a" label="Active" value={state === 'error' ? '–' : String(count('active'))} />,
                  <StatsCard key="s" label="Scheduled" value={state === 'error' ? '–' : String(count('scheduled'))} />,
                  <StatsCard key="d" label="Drafts" value={state === 'error' ? '–' : String(count('draft'))} />,
                  <StatsCard
                    key="r"
                    label="Responses"
                    value={state === 'error' ? '–' : String(totalResponses)}
                    comparison="Across all surveys"
                  />,
                ]}
          </div>
          <DataTable
            caption="Surveys"
            columns={columns}
            rows={rows}
            getRowId={(r) => r.id}
            getRowLabel={(r) => r.title}
            selectable={false}
            pageSize={8}
            searchPlaceholder="Search surveys"
            filter={{ label: 'Status', key: 'statusLabel', options: ORDER.map((s) => STATUS_LABEL[s]) }}
            loading={state === 'loading'}
            error={state === 'error' ? { message: 'Surveys could not be loaded.', onRetry: reload } : undefined}
            emptyTitle="No matching surveys"
            emptyDescription="Try a different search or clear the status filter."
            rowActions={(r) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="tertiary" size="icon-sm" aria-label={`Actions for ${r.title}`} className="text-fg">
                    <MoreHorizontalIcon className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {r.status !== 'draft' && (
                    <DropdownMenuItem onSelect={() => go(`/admin/surveys/${r.id}`)}>View results</DropdownMenuItem>
                  )}
                  {r.status !== 'closed' && (
                    <DropdownMenuItem onSelect={() => go(`/admin/surveys/${r.id}/edit`)}>Edit</DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onSelect={() => {
                      const copy = duplicate(r.id);
                      if (copy)
                        toast({ title: 'Survey copied', description: `“${copy.title}” is saved as a draft.`, intent: 'success' });
                    }}
                  >
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem intent="danger" onSelect={() => setToDelete(r)}>
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          />
        </TabsContent>

        <TabsContent value="templates" className="pt-[var(--aras-space-lg)]">
          {templates.length === 0 ? (
            <EmptyState
              headingLevel="h2"
              title="No templates yet"
              description="Turn on “Save as template” when you save a survey, and it shows up here."
            />
          ) : (
            <ul className="grid gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
              {templates.map((t) => (
                <li key={t.id} className="flex">
                  <Card className="flex w-full flex-col">
                    <CardHeader>
                      <CardTitle as="h2">{t.title}</CardTitle>
                      <CardDescription>{t.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-small text-fg-secondary">{t.questions.length} questions</p>
                    </CardContent>
                    <CardFooter>
                      <Button
                        variant="secondary"
                        onClick={() => go(`/admin/surveys/new?template=${t.id}`)}
                        aria-label={`Use template: ${t.title}`}
                      >
                        Use template
                      </Button>
                    </CardFooter>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <Modal open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        {toDelete && (
          <ModalContent size="sm">
            <ModalHeader>
              <ModalTitle>Delete this survey?</ModalTitle>
              <ModalDescription>
                <span className="font-semibold text-fg">{toDelete.title}</span>
                {toDelete.responses.length > 0 ? ` and its ${toDelete.responses.length} responses` : ''} will be deleted. This
                cannot be undone.
              </ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <ModalClose asChild>
                <Button variant="secondary">Cancel</Button>
              </ModalClose>
              <Button
                variant="danger"
                onClick={() => {
                  remove(toDelete.id);
                  toast({ title: 'Survey deleted', intent: 'success' });
                  setToDelete(null);
                }}
              >
                Delete survey
              </Button>
            </ModalFooter>
          </ModalContent>
        )}
      </Modal>
    </>
  );
}
