import * as React from 'react';
import { Button, FileField, Form, FormActions, FormBody, FormRow, Input, Textarea, useToast } from '@tamilarasan/aras-ui';
import { PageHeader } from '@tamilarasan/aras-patterns';
import { go } from '../router';
import { Callout } from '../shared/Callout';
import { useTrainingStore } from './store';

type Field = 'title' | 'purpose' | 'audience' | 'participants' | 'from' | 'to';
type Errors = Partial<Record<Field, string>>;

const today = () => new Date().toISOString().slice(0, 10);

function validate(v: Record<Field, string>): Errors {
  const e: Errors = {};
  if (!v.title.trim()) e.title = 'Enter a title for the training.';
  if (!v.purpose.trim()) e.purpose = 'Say what the team should be able to do after the training.';
  if (!v.audience.trim()) e.audience = 'Enter who the training is for.';
  const n = Number(v.participants);
  if (!v.participants) e.participants = 'Enter how many people will attend.';
  else if (!Number.isInteger(n) || n < 1) e.participants = 'Enter a whole number, 1 or more.';
  if (!v.from) e.from = 'Choose a start date.';
  else if (v.from < today()) e.from = 'The start date cannot be in the past.';
  if (!v.to) e.to = 'Choose an end date.';
  else if (v.from && v.to < v.from) e.to = 'The end date must be on or after the start date.';
  return e;
}

export function NewRequestPage() {
  const { submit } = useTrainingStore();
  const toast = useToast();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [values, setValues] = React.useState<Record<Field, string>>({ title: '', purpose: '', audience: '', participants: '', from: '', to: '' });
  const [details, setDetails] = React.useState('');
  const [files, setFiles] = React.useState<string[]>([]);
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);

  const bind = (name: Field) => ({
    name,
    value: values[name],
    error: errors[name],
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
    },
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      const created = submit({
        title: values.title.trim(),
        purpose: values.purpose.trim(),
        audience: values.audience.trim(),
        participants: Number(values.participants),
        from: values.from,
        to: values.to,
        details: details.trim(),
        documents: files,
      });
      toast({ title: 'Request sent', description: 'The L&D team will review it. You will get an email with the answer.', intent: 'success' });
      go(`/training-requests/${created.id}`);
    }, 500);
  };

  return (
    <>
      <PageHeader
        title="New training request"
        description="Tell the L&D team what training your team needs. Fields marked required must be filled in."
        breadcrumbs={[{ label: 'Learning' }, { label: 'My training requests', href: '#/training-requests' }, { label: 'New request' }]}
      />
      <div className="grid items-start gap-[var(--aras-space-lg)] lg:grid-cols-3">
        <Form ref={formRef} onSubmit={onSubmit} noValidate className="lg:col-span-2" aria-label="New training request">
          <FormBody>
            <Input label="Training title" placeholder="For example, Advanced React workshop" {...bind('title')} />
            <Textarea label="Purpose" hint="What should people be able to do after the training?" rows={4} {...bind('purpose')} />
            <FormRow>
              <Input label="Target audience" placeholder="For example, Frontend developers" {...bind('audience')} />
              <Input label="Expected participants" type="number" min={1} inputMode="numeric" {...bind('participants')} />
            </FormRow>
            <FormRow>
              <Input label="Preferred start date" type="date" min={today()} {...bind('from')} />
              <Input label="Preferred end date" type="date" min={values.from || today()} {...bind('to')} />
            </FormRow>
            <FileField
              label="Supporting documents (optional)"
              hint="PDF, Word, PowerPoint or Excel. Up to 10 MB each."
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => f.name))}
            />
            <Textarea label="Additional details (optional)" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} />
          </FormBody>
          <FormActions>
            <Button type="button" variant="secondary" onClick={() => go('/training-requests')}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit request
            </Button>
          </FormActions>
        </Form>
        <Callout title="What happens next?">
          The L&D team reviews your request. They approve it, reject it with a reason, or ask you for more information. You get an
          email each time the status changes.
        </Callout>
      </div>
    </>
  );
}
