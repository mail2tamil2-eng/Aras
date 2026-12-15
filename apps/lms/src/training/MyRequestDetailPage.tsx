import * as React from 'react';
import { Button, FileField, Form, FormActions, FormBody, FormHeader, Textarea, useToast } from '@tamilarasan/aras-ui';
import { PageHeader } from '@tamilarasan/aras-patterns';
import { Callout } from '../shared/Callout';
import { DetailSkeleton, RequestNotFound } from './NotFound';
import { ActivityLog, RequestDetails, submitterMeta } from './RequestSummary';
import { StatusChip } from './StatusChip';
import { useTrainingStore } from './store';
import type { TrainingRequest } from './types';

export function MyRequestDetailPage({ id }: { id: string }) {
  const { state, requests } = useTrainingStore();
  const request = requests.find((r) => r.id === id);

  if (state === 'loading') return <DetailSkeleton />;
  if (!request) return <RequestNotFound backHref="#/training-requests" backLabel="Back to my requests" />;

  const lastNote = [...request.activity].reverse().find((a) => a.note && a.by !== request.submittedBy.name);

  return (
    <>
      <PageHeader
        title={request.title}
        breadcrumbs={[{ label: 'Learning' }, { label: 'My training requests', href: '#/training-requests' }, { label: request.id }]}
        meta={[{ label: 'Status', value: <StatusChip status={request.status} /> }, ...submitterMeta(request)]}
      />
      {request.status === 'pending' && <Callout title="Waiting for review">The L&D team will review this request. You will get an email with the answer.</Callout>}
      {request.status === 'approved' && <Callout title="Approved">The L&D team will contact you to plan the sessions.</Callout>}
      {request.status === 'rejected' && lastNote && (
        <Callout intent="danger" title="Why it was rejected">
          “{lastNote.note}”
        </Callout>
      )}
      <div className="grid items-start gap-[var(--aras-space-lg)] lg:grid-cols-3">
        <div className="flex flex-col gap-[var(--aras-space-lg)] lg:col-span-2">
          {request.status === 'needs-info' && <ReplyForm request={request} question={lastNote?.note} />}
          <RequestDetails request={request} />
        </div>
        <ActivityLog request={request} />
      </div>
    </>
  );
}

function ReplyForm({ request, question }: { request: TrainingRequest; question?: string }) {
  const { reply } = useTrainingStore();
  const toast = useToast();
  const [text, setText] = React.useState('');
  const [files, setFiles] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string>();
  const ref = React.useRef<HTMLTextAreaElement>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Write your reply before you send it.');
      ref.current?.focus();
      return;
    }
    reply(request.id, text.trim(), files);
    toast({ title: 'Reply sent', description: 'The request is back with the L&D team.', intent: 'success' });
  };

  return (
    <Form onSubmit={onSubmit} noValidate aria-labelledby="reply-heading">
      <FormHeader title={<span id="reply-heading">The L&D team needs more information</span>} description={question ? `“${question}”` : undefined} />
      <FormBody>
        <Textarea
          ref={ref}
          label="Your reply"
          required
          rows={4}
          value={text}
          error={error}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(undefined);
          }}
        />
        <FileField label="More documents (optional)" hint="PDF, Word, PowerPoint or Excel. Up to 10 MB each." multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => f.name))} />
      </FormBody>
      <FormActions>
        <Button type="submit">Send reply</Button>
      </FormActions>
    </Form>
  );
}
