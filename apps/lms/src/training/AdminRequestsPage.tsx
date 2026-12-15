import * as React from 'react';
import { Button, DownloadIcon, Input, Select, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger } from '@tamilarasan/aras-ui';
import { DataTable, PageHeader, StatsCard, type DataTableColumn } from '@tamilarasan/aras-patterns';
import { go } from '../router';
import { formatDate, formatRange } from '../shared/format';
import { StatusChip } from './StatusChip';
import { useTrainingStore } from './store';
import { STATUS_LABEL, type RequestStatus, type TrainingRequest } from './types';

type Row = TrainingRequest & { statusLabel: string };

const columns: DataTableColumn<Row>[] = [
  {
    key: 'title',
    header: 'Request',
    accessor: (r) => `${r.title} ${r.submittedBy.name} ${r.id}`,
    cell: (r) => (
      <div className="flex min-w-48 flex-col gap-[var(--aras-space-2xs)]">
        <a href={`#/admin/training-requests/${r.id}`} className="font-medium text-link underline-offset-2 hover:underline">
          {r.title}
        </a>
        <span className="text-caption text-fg-secondary">
          {r.submittedBy.name} · {r.id}
        </span>
      </div>
    ),
  },
  { key: 'audience', header: 'Audience' },
  { key: 'participants', header: 'People', align: 'right' },
  { key: 'schedule', header: 'Preferred dates', accessor: (r) => formatRange(r.from, r.to), cell: (r) => <span className="whitespace-nowrap">{formatRange(r.from, r.to)}</span> },
  { key: 'submittedOn', header: 'Submitted', accessor: (r) => formatDate(r.submittedOn), cell: (r) => <span className="whitespace-nowrap">{formatDate(r.submittedOn)}</span> },
  { key: 'statusLabel', header: 'Status', cell: (r) => <StatusChip status={r.status} /> },
];

const ORDER: RequestStatus[] = ['pending', 'needs-info', 'approved', 'rejected'];

export function AdminRequestsPage() {
  const { state, requests, reload } = useTrainingStore();
  const rows: Row[] = React.useMemo(
    () =>
      [...requests]
        .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.submittedOn.localeCompare(a.submittedOn))
        .map((r) => ({ ...r, statusLabel: STATUS_LABEL[r.status] })),
    [requests],
  );
  const count = (s: RequestStatus) => requests.filter((r) => r.status === s).length;

  return (
    <>
      <PageHeader
        title="Training requests"
        description="Review training that managers ask for. Pending requests are listed first."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Training requests' }]}
      />
      <Tabs defaultValue="requests">
        <TabsList aria-label="Training requests views">
          <TabsTrigger value="requests">Requests</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="flex flex-col gap-[var(--aras-space-lg)] pt-[var(--aras-space-lg)]">
          <div className="grid grid-cols-2 gap-[var(--aras-space-md)] xl:grid-cols-4">
            {ORDER.map((s) =>
              state === 'loading' ? (
                <Skeleton key={s} className="h-28 rounded-card" />
              ) : (
                <StatsCard key={s} label={STATUS_LABEL[s]} value={state === 'error' ? '–' : String(count(s))} />
              ),
            )}
          </div>
          <DataTable
            caption="Training requests"
            columns={columns}
            rows={rows}
            getRowId={(r) => r.id}
            getRowLabel={(r) => r.title}
            selectable={false}
            searchPlaceholder="Search by title, manager or ID"
            filter={{ label: 'Status', key: 'statusLabel', options: ORDER.map((s) => STATUS_LABEL[s]) }}
            loading={state === 'loading'}
            error={state === 'error' ? { message: 'Training requests could not be loaded.', onRetry: reload } : undefined}
            emptyTitle="No matching requests"
            emptyDescription="Try a different search or clear the status filter."
            rowActions={(r) => (
              <Button variant={r.status === 'pending' ? 'secondary' : 'tertiary'} size="sm" onClick={() => go(`/admin/training-requests/${r.id}`)} aria-label={`${r.status === 'pending' ? 'Review' : 'View'} ${r.title}`}>
                {r.status === 'pending' ? 'Review' : 'View'}
              </Button>
            )}
          />
        </TabsContent>

        <TabsContent value="reports" className="pt-[var(--aras-space-lg)]">
          <Reports requests={requests} loading={state === 'loading'} />
        </TabsContent>
      </Tabs>
    </>
  );
}

function Reports({ requests, loading }: { requests: TrainingRequest[]; loading: boolean }) {
  const [from, setFrom] = React.useState('');
  const [to, setTo] = React.useState('');
  const [status, setStatus] = React.useState<'all' | RequestStatus>('all');
  const rangeError = from && to && to < from ? 'End date must be on or after the start date.' : undefined;

  const inRange = requests.filter(
    (r) => (!from || r.submittedOn >= from) && (!to || r.submittedOn <= to) && (status === 'all' || r.status === status),
  );
  const decided = inRange.filter((r) => r.status === 'approved' || r.status === 'rejected');
  const approved = inRange.filter((r) => r.status === 'approved').length;
  const approvalRate = decided.length ? `${Math.round((approved / decided.length) * 100)}%` : '–';
  const people = inRange.reduce((sum, r) => sum + r.participants, 0);

  const exportCsv = () => {
    const header = ['ID', 'Title', 'Audience', 'Participants', 'From', 'To', 'Submitted by', 'Submitted on', 'Status'];
    const lines = inRange.map((r) => [r.id, r.title, r.audience, r.participants, r.from, r.to, r.submittedBy.name, r.submittedOn, STATUS_LABEL[r.status]]);
    const csv = [header, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'training-requests.csv' });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="reports-heading" className="flex flex-col gap-[var(--aras-space-lg)]">
      <h2 id="reports-heading" className="sr-only">
        Reports
      </h2>
      <div className="grid gap-[var(--aras-space-md)] sm:grid-cols-3">
        <Input label="Submitted from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input label="Submitted to" type="date" value={to} min={from || undefined} error={rangeError} onChange={(e) => setTo(e.target.value)} />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          options={[{ value: 'all', label: 'All statuses' }, ...ORDER.map((s) => ({ value: s, label: STATUS_LABEL[s] }))]}
        />
      </div>
      <div className="grid gap-[var(--aras-space-md)] sm:grid-cols-3">
        {loading ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-card" />)
        ) : (
          <>
            <StatsCard label="Requests" value={String(inRange.length)} comparison="In the selected range" />
            <StatsCard label="Approval rate" value={approvalRate} comparison="Of approved and rejected requests" />
            <StatsCard label="Expected participants" value={String(people)} comparison="Across these requests" />
          </>
        )}
      </div>
      <div>
        <Button variant="secondary" leftIcon={<DownloadIcon />} onClick={exportCsv} disabled={loading || inRange.length === 0 || !!rangeError}>
          Export as CSV
        </Button>
      </div>
    </section>
  );
}
