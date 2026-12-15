import { Avatar, Card, CardContent, CardHeader, CardTitle, FileIcon } from '@tamilarasan/aras-ui';
import { formatDate, formatDateTime } from '../shared/format';
import type { ActivityEntry, TrainingRequest } from './types';

const ACTION_TEXT: Record<ActivityEntry['action'], string> = {
  submitted: 'Submitted the request',
  approved: 'Approved the request',
  rejected: 'Rejected the request',
  'asked-for-info': 'Asked for more information',
  replied: 'Replied with more information',
};

/** The request itself: purpose, facts and documents. Same on the admin and manager side. */
export function RequestDetails({ request }: { request: TrainingRequest }) {
  const facts = [
    { label: 'Target audience', value: request.audience },
    { label: 'Expected participants', value: `${request.participants} people` },
    { label: 'Preferred start', value: formatDate(request.from) },
    { label: 'Preferred end', value: formatDate(request.to) },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">About this training</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-[var(--aras-space-lg)]">
        <section className="flex flex-col gap-[var(--aras-space-2xs)]">
          <h3 className="text-small font-semibold text-fg-secondary">Purpose</h3>
          <p className="text-body text-fg">{request.purpose}</p>
        </section>
        <dl className="grid gap-[var(--aras-space-md)] sm:grid-cols-2">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-[var(--aras-space-2xs)]">
              <dt className="text-small font-semibold text-fg-secondary">{f.label}</dt>
              <dd className="text-body text-fg">{f.value}</dd>
            </div>
          ))}
        </dl>
        {request.details && (
          <section className="flex flex-col gap-[var(--aras-space-2xs)]">
            <h3 className="text-small font-semibold text-fg-secondary">Additional details</h3>
            <p className="text-body text-fg">{request.details}</p>
          </section>
        )}
        <section className="flex flex-col gap-[var(--aras-space-xs)]">
          <h3 className="text-small font-semibold text-fg-secondary">Supporting documents</h3>
          {request.documents.length === 0 ? (
            <p className="text-small text-fg-secondary">No documents attached.</p>
          ) : (
            <ul className="flex flex-col gap-[var(--aras-space-xs)]">
              {request.documents.map((d) => (
                <li key={d} className="flex items-center gap-[var(--aras-space-xs)] text-small text-fg">
                  <FileIcon aria-hidden="true" className="size-4 text-fg-secondary" />
                  {d}
                </li>
              ))}
            </ul>
          )}
        </section>
      </CardContent>
    </Card>
  );
}

/** Who did what, oldest first. Built from the request's real history. */
export function ActivityLog({ request }: { request: TrainingRequest }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-[var(--aras-space-md)]">
          {request.activity.map((a, i) => (
            <li key={i} className="flex gap-[var(--aras-space-sm)]">
              <span aria-hidden="true" className="flex">
                <Avatar name={a.by} size="sm" />
              </span>
              <div className="flex min-w-0 flex-col gap-[var(--aras-space-2xs)]">
                <p className="text-small text-fg">
                  <span className="font-semibold">{a.by}</span> · {ACTION_TEXT[a.action]}
                </p>
                <p className="text-caption text-fg-secondary">
                  <time dateTime={a.at}>{formatDateTime(a.at)}</time>
                </p>
                {a.note && <p className="text-small text-fg">“{a.note}”</p>}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

export function submitterMeta(request: TrainingRequest) {
  return [
    { label: 'Request ID', value: request.id },
    { label: 'Submitted by', value: `${request.submittedBy.name} (${request.submittedBy.email})` },
    { label: 'Submitted on', value: formatDate(request.submittedOn) },
  ];
}
