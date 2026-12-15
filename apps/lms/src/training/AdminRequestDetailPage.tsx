import * as React from 'react';
import { Button, useToast } from '@tamilarasan/aras-ui';
import { PageHeader } from '@tamilarasan/aras-patterns';
import { Callout } from '../shared/Callout';
import { DecisionModal, type Decision } from './DecisionModal';
import { DetailSkeleton, RequestNotFound } from './NotFound';
import { ActivityLog, RequestDetails, submitterMeta } from './RequestSummary';
import { StatusChip } from './StatusChip';
import { useTrainingStore } from './store';

const TOAST: Record<Decision, { title: string; description: string }> = {
  approved: { title: 'Request approved', description: 'The manager has been told.' },
  'needs-info': { title: 'Question sent', description: 'The request is back with the manager.' },
  rejected: { title: 'Request rejected', description: 'The manager has been told why.' },
};

export function AdminRequestDetailPage({ id }: { id: string }) {
  const { state, requests, decide } = useTrainingStore();
  const toast = useToast();
  const [decision, setDecision] = React.useState<Decision | null>(null);
  const request = requests.find((r) => r.id === id);
  const breadcrumbs = [{ label: 'Admin' }, { label: 'Training requests', href: '#/admin/training-requests' }, { label: request?.id ?? id }];

  if (state === 'loading') return <DetailSkeleton />;
  if (!request) return <RequestNotFound backHref="#/admin/training-requests" backLabel="Back to training requests" />;

  const pending = request.status === 'pending';
  const lastNote = [...request.activity].reverse().find((a) => a.note);

  return (
    <>
      <PageHeader
        title={request.title}
        breadcrumbs={breadcrumbs}
        meta={[{ label: 'Status', value: <StatusChip status={request.status} /> }, ...submitterMeta(request)]}
        actions={
          pending ? (
            <>
              <Button variant="danger" onClick={() => setDecision('rejected')}>
                Reject
              </Button>
              <Button variant="secondary" onClick={() => setDecision('needs-info')}>
                Ask for more info
              </Button>
              <Button onClick={() => setDecision('approved')}>Approve</Button>
            </>
          ) : undefined
        }
      />

      {request.status === 'needs-info' && (
        <Callout title="Waiting for the manager">You asked for more information. The request comes back here when they reply.</Callout>
      )}
      {pending && lastNote && request.activity.at(-1)?.action === 'replied' && (
        <Callout title={`${request.submittedBy.name} replied`}>“{lastNote.note}”</Callout>
      )}

      <div className="grid items-start gap-[var(--aras-space-lg)] lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RequestDetails request={request} />
        </div>
        <ActivityLog request={request} />
      </div>

      <DecisionModal
        request={request}
        decision={decision}
        onOpenChange={(open) => !open && setDecision(null)}
        onConfirm={(d, note) => {
          decide(request.id, d, note);
          setDecision(null);
          toast({ ...TOAST[d], intent: 'success' });
        }}
      />
    </>
  );
}
