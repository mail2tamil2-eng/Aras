import * as React from 'react';
import { Button, PlusIcon } from '@tamilarasan/aras-ui';
import { DataTable, EmptyState, PageHeader, type DataTableColumn } from '@tamilarasan/aras-patterns';
import { go } from '../router';
import { formatDate, formatRange } from '../shared/format';
import { Callout } from '../shared/Callout';
import { StatusChip } from './StatusChip';
import { CURRENT_USER, useTrainingStore } from './store';
import { STATUS_LABEL, type TrainingRequest } from './types';

type Row = TrainingRequest & { statusLabel: string };

const columns: DataTableColumn<Row>[] = [
  {
    key: 'title',
    header: 'Training',
    cell: (r) => (
      <a href={`#/training-requests/${r.id}`} className="font-medium text-link underline-offset-2 hover:underline">
        {r.title}
      </a>
    ),
  },
  { key: 'audience', header: 'Audience' },
  { key: 'participants', header: 'People', align: 'right' },
  { key: 'schedule', header: 'Preferred dates', accessor: (r) => formatRange(r.from, r.to), cell: (r) => <span className="whitespace-nowrap">{formatRange(r.from, r.to)}</span> },
  { key: 'submittedOn', header: 'Submitted', accessor: (r) => formatDate(r.submittedOn), cell: (r) => <span className="whitespace-nowrap">{formatDate(r.submittedOn)}</span> },
  { key: 'statusLabel', header: 'Status', cell: (r) => <StatusChip status={r.status} /> },
];

export function MyRequestsPage() {
  const { state, requests, reload } = useTrainingStore();
  // The demo user sees their own requests plus the sample team's, so the list is not empty.
  const rows: Row[] = React.useMemo(() => requests.map((r) => ({ ...r, statusLabel: STATUS_LABEL[r.status] })), [requests]);
  const needsReply = requests.filter((r) => r.status === 'needs-info').length;

  return (
    <>
      <PageHeader
        title="My training requests"
        description={`Ask for training for your team and track the answer. Signed in as ${CURRENT_USER.name}.`}
        breadcrumbs={[{ label: 'Learning' }, { label: 'My training requests' }]}
        actions={
          <Button leftIcon={<PlusIcon />} onClick={() => go('/training-requests/new')}>
            New request
          </Button>
        }
      />
      {state === 'ready' && needsReply > 0 && (
        <Callout title={`${needsReply} request${needsReply > 1 ? 's need' : ' needs'} your reply`}>
          The L&D team asked for more information. Open the request and reply so they can decide.
        </Callout>
      )}
      {state === 'ready' && rows.length === 0 ? (
        <EmptyState
          size="lg"
          headingLevel="h2"
          title="No training requests yet"
          description="Ask for training for your team. The L&D team reviews every request."
          primaryAction={{ label: 'New request', href: '#/training-requests/new' }}
        />
      ) : (
        <DataTable
          caption="My training requests"
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.title}
          selectable={false}
          searchPlaceholder="Search by title or audience"
          filter={{ label: 'Status', key: 'statusLabel', options: Object.values(STATUS_LABEL) }}
          loading={state === 'loading'}
          error={state === 'error' ? { message: 'Your requests could not be loaded.', onRetry: reload } : undefined}
          rowActions={(r) => (
            <Button
              variant={r.status === 'needs-info' ? 'secondary' : 'tertiary'}
              size="sm"
              onClick={() => go(`/training-requests/${r.id}`)}
              aria-label={`${r.status === 'needs-info' ? 'Reply to' : 'View'} ${r.title}`}
            >
              {r.status === 'needs-info' ? 'Reply' : 'View'}
            </Button>
          )}
        />
      )}
    </>
  );
}
