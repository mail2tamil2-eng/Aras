import * as React from 'react';
import {
  Button,
  Card,
  CardContent,
  CheckboxField,
  Input,
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  Textarea,
  useToast,
} from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { go } from '../router';
import { Callout } from '../shared/Callout';
import { daysBetween, formatDate, without } from '../shared/format';
import { DetailSkeleton } from '../training/NotFound';
import { useMySurveys, useSurveyStore } from './store';
import type { Answer, Question } from './types';

const isAnswered = (a: Answer | undefined) => a !== undefined && (Array.isArray(a) ? a.length > 0 : a.trim() !== '');

export function TakeSurveyPage({ id }: { id: string }) {
  const store = useSurveyStore();
  const mine = useMySurveys();
  const toast = useToast();
  const item = mine.find((m) => m.survey.id === id);
  const [answers, setAnswers] = React.useState<Record<string, Answer> | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [clearOpen, setClearOpen] = React.useState(false);
  const listRef = React.useRef<HTMLOListElement>(null);

  // Start from the saved draft once the store has loaded.
  React.useEffect(() => {
    if (store.state === 'ready' && answers === null && item) setAnswers({ ...(store.drafts[id] ?? {}) });
  }, [store.state, store.drafts, id, item, answers]);

  if (store.state === 'loading') return <DetailSkeleton />;
  if (store.state === 'error')
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="The survey could not load"
        description="Check your connection and try again."
        secondaryAction={{ label: 'Try again', onClick: store.reload }}
      />
    );
  if (!item)
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="Survey not found"
        description="It may have closed, or it was not sent to you."
        primaryAction={{ label: 'Back to my surveys', href: '#/surveys' }}
      />
    );

  const { survey, status } = item;
  if (status === 'completed') {
    go(`/surveys/${id}/response`);
    return null;
  }
  if (status === 'upcoming' || status === 'missed')
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title={status === 'upcoming' ? `This survey opens on ${formatDate(survey.start)}` : 'This survey has closed'}
        description={
          status === 'upcoming'
            ? 'Come back then to answer it.'
            : `It closed on ${formatDate(survey.end)}. Thanks for your interest.`
        }
        primaryAction={{ label: 'Back to my surveys', href: '#/surveys' }}
      />
    );
  if (!answers) return <DetailSkeleton />;

  const total = survey.questions.length;
  const done = survey.questions.filter((q) => isAnswered(answers[q.id])).length;
  const daysLeft = daysBetween(new Date(), new Date(survey.end));

  const setAnswer = (qid: string, a: Answer) => {
    setAnswers((cur) => ({ ...cur, [qid]: a }));
    if (errors[qid]) setErrors((e) => without(e, qid));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = survey.questions.filter((q) => q.required && !isAnswered(answers[q.id]));
    if (missing.length) {
      setErrors(Object.fromEntries(missing.map((q) => [q.id, 'Answer this question to submit.'])));
      toast({
        title: `${missing.length} required question${missing.length > 1 ? 's' : ''} left`,
        description: 'They are marked in red.',
        intent: 'error',
      });
      requestAnimationFrame(() =>
        listRef.current
          ?.querySelector<HTMLElement>(
            `#q-${missing[0]!.id} input, #q-${missing[0]!.id} textarea, #q-${missing[0]!.id} select, #q-${missing[0]!.id} button`,
          )
          ?.focus(),
      );
      return;
    }
    const clean = Object.fromEntries(Object.entries(answers).filter(([, a]) => isAnswered(a)));
    store.submit(id, clean);
    toast({ title: 'Survey submitted', description: 'Thank you. Your answers are saved.', intent: 'success' });
    go(`/surveys/${id}/response`);
  };

  const saveDraft = () => {
    store.saveDraft(id, Object.fromEntries(Object.entries(answers).filter(([, a]) => isAnswered(a))));
    toast({ title: 'Progress saved', description: 'Come back any time before the survey closes.', intent: 'success' });
    go('/surveys');
  };

  return (
    <>
      <PageHeader
        title={survey.title}
        description={survey.description}
        breadcrumbs={[{ label: 'Learning' }, { label: 'My surveys', href: '#/surveys' }, { label: survey.title }]}
        meta={[
          {
            label: 'Closes',
            value: daysLeft <= 0 ? 'Today' : `${formatDate(survey.end)}, in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`,
          },
          { label: 'Questions', value: String(survey.questions.length) },
        ]}
      />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-[var(--aras-space-lg)]">
        {survey.anonymous && (
          <Callout title="Your answers are anonymous">Admins see what you answered, but not who you are.</Callout>
        )}
        <div className="sticky top-16 z-10 -mx-[var(--aras-space-xs)] rounded-card border border-border bg-surface px-[var(--aras-space-md)] py-[var(--aras-space-sm)] shadow-sm">
          <Progress label="Your progress" value={done} max={total} showValue="fraction" size="sm" />
        </div>
        <form onSubmit={submit} noValidate aria-label={survey.title} className="flex flex-col gap-[var(--aras-space-lg)]">
          <p className="text-small text-fg-secondary">Questions marked optional can be skipped. All others need an answer.</p>
          <ol ref={listRef} className="flex flex-col gap-[var(--aras-space-md)]">
            {survey.questions.map((q, i) => (
              <li key={q.id} id={`q-${q.id}`} className="scroll-mt-32">
                <Card className={errors[q.id] ? 'border-danger-border' : undefined}>
                  <CardContent className="pt-[var(--aras-space-lg)]">
                    <QuestionField
                      index={i}
                      question={q}
                      value={answers[q.id]}
                      error={errors[q.id]}
                      onChange={(a) => setAnswer(q.id, a)}
                    />
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
          <div className="flex flex-col-reverse gap-[var(--aras-space-sm)] border-t border-border pt-[var(--aras-space-lg)] sm:flex-row sm:items-center">
            <Button type="button" variant="tertiary" disabled={done === 0} onClick={() => setClearOpen(true)}>
              Clear answers
            </Button>
            <div className="flex flex-col-reverse gap-[var(--aras-space-sm)] sm:ml-auto sm:flex-row">
              <Button type="button" variant="secondary" onClick={saveDraft}>
                Save and finish later
              </Button>
              <Button type="submit">Submit survey</Button>
            </div>
          </div>
        </form>
      </div>

      <Modal open={clearOpen} onOpenChange={setClearOpen}>
        <ModalContent size="sm">
          <ModalHeader>
            <ModalTitle>Clear all answers?</ModalTitle>
            <ModalDescription>
              This removes the {done} answers you gave, including saved progress. You cannot undo this.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose asChild>
              <Button variant="secondary">Keep answers</Button>
            </ModalClose>
            <Button
              variant="danger"
              onClick={() => {
                setAnswers({});
                setErrors({});
                store.clearDraft(id);
                setClearOpen(false);
                toast({ title: 'Answers cleared', intent: 'default' });
              }}
            >
              Clear answers
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

function QuestionField({
  index,
  question: q,
  value,
  error,
  onChange,
}: {
  index: number;
  question: Question;
  value: Answer | undefined;
  error?: string;
  onChange: (a: Answer) => void;
}) {
  const title = `${index + 1}. ${q.title}${q.required ? '' : ' (optional)'}`;
  const legendId = `q-${q.id}-legend`;
  const errorId = `q-${q.id}-error`;
  const hintId = `q-${q.id}-hint`;
  const describedBy = [q.description && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  const str = typeof value === 'string' ? value : '';

  // Single-control questions: the field's own label is the question.
  if (q.type === 'text')
    return (
      <Textarea
        label={title}
        hint={q.description}
        error={error}
        rows={4}
        required={q.required}
        value={str}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  if (q.type === 'date' || q.type === 'time')
    return (
      <div className="sm:max-w-xs">
        <Input
          label={title}
          hint={q.description}
          error={error}
          type={q.type}
          required={q.required}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  if (q.type === 'dropdown')
    return (
      <Select
        label={title}
        hint={q.description}
        error={error}
        required={q.required}
        placeholder="Choose an answer"
        value={str}
        onChange={(e) => onChange(e.target.value)}
        options={(q.options ?? []).map((o) => ({ value: o, label: o }))}
      />
    );

  // Grouped questions: a fieldset whose legend is the question.
  const picked = Array.isArray(value) ? value : [];
  return (
    <fieldset aria-describedby={describedBy} className="flex min-w-0 flex-col gap-[var(--aras-space-sm)]">
      <legend id={legendId} className="mb-[var(--aras-space-sm)] text-body font-semibold text-fg">
        {title}
      </legend>
      {q.description && (
        <p id={hintId} className="-mt-[var(--aras-space-xs)] text-small text-fg-secondary">
          {q.description}
        </p>
      )}
      {q.type === 'single' && (
        <RadioGroup
          aria-labelledby={legendId}
          aria-required={q.required}
          aria-invalid={!!error}
          value={str}
          onValueChange={onChange}
        >
          {(q.options ?? []).map((o) => (
            <RadioGroupItem key={o} value={o} label={o} />
          ))}
        </RadioGroup>
      )}
      {q.type === 'multiple' && (
        <div className="flex flex-col gap-[var(--aras-space-sm)]">
          <p className="text-small text-fg-secondary">Choose all that apply.</p>
          {(q.options ?? []).map((o) => (
            <CheckboxField
              key={o}
              label={o}
              checked={picked.includes(o)}
              onCheckedChange={(c) =>
                onChange(
                  c
                    ? [...picked, o].sort((a, b) => q.options!.indexOf(a) - q.options!.indexOf(b))
                    : picked.filter((x) => x !== o),
                )
              }
            />
          ))}
        </div>
      )}
      {q.type === 'rating' && (
        <RatingScale
          legendId={legendId}
          scale={q.scale ?? 5}
          value={str}
          required={q.required}
          invalid={!!error}
          onChange={onChange}
        />
      )}
      {error && (
        <p id={errorId} className="flex items-center gap-1 text-small font-medium text-danger-fg">
          {error}
        </p>
      )}
    </fieldset>
  );
}

// TODO(aras): candidate component. A segmented 1–N rating scale built on RadioGroup.
function RatingScale({
  legendId,
  scale,
  value,
  required,
  invalid,
  onChange,
}: {
  legendId: string;
  scale: number;
  value: string;
  required: boolean;
  invalid: boolean;
  onChange: (v: string) => void;
}) {
  const ends = `${legendId}-ends`;
  return (
    <div className="flex flex-col gap-[var(--aras-space-xs)]">
      <RadioGroup
        aria-labelledby={legendId}
        aria-describedby={ends}
        aria-required={required}
        aria-invalid={invalid}
        orientation="horizontal"
        value={value}
        onValueChange={onChange}
        className={scale > 5 ? 'gap-x-[var(--aras-space-md)] gap-y-[var(--aras-space-sm)]' : undefined}
      >
        {Array.from({ length: scale }, (_, i) => String(i + 1)).map((n) => (
          <RadioGroupItem key={n} value={n} label={n} />
        ))}
      </RadioGroup>
      <p id={ends} className="text-caption text-fg-secondary">
        1 is the lowest, {scale} is the highest.
      </p>
    </div>
  );
}
