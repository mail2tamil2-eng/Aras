import * as React from 'react';
import {
  Button,
  Card,
  ChevronDownIcon,
  ChevronUpIcon,
  Input,
  PlusIcon,
  Select,
  SwitchField,
  TrashIcon,
  XIcon,
} from '@tamilarasan/aras-ui';
import { QUESTION_TYPES, hasOptions, type Question, type QuestionType } from './types';

export interface QuestionErrors {
  title?: string;
  options?: string;
}

export function validateQuestion(q: Question): QuestionErrors {
  const e: QuestionErrors = {};
  if (!q.title.trim()) e.title = 'Write the question.';
  if (hasOptions(q.type)) {
    const opts = (q.options ?? []).map((o) => o.trim()).filter(Boolean);
    if (opts.length < 2) e.options = 'Add at least two options.';
    else if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) e.options = 'Each option must be different.';
  }
  return e;
}

const PREVIEW: Partial<Record<QuestionType, string>> = {
  text: 'Learners type a written answer.',
  date: 'Learners pick a date.',
  time: 'Learners pick a time.',
};

/** One question in the builder. Reordering uses buttons, so it works with a keyboard and screen readers. */
export const QuestionEditor = React.forwardRef<
  HTMLInputElement,
  {
    question: Question;
    index: number;
    total: number;
    errors?: QuestionErrors;
    onChange: (patch: Partial<Question>) => void;
    onMove: (dir: -1 | 1) => void;
    onDuplicate: () => void;
    onDelete: () => void;
  }
>(function QuestionEditor({ question: q, index, total, errors, onChange, onMove, onDuplicate, onDelete }, titleRef) {
  const n = index + 1;
  const optionRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const [focusOption, setFocusOption] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (focusOption !== null) {
      optionRefs.current[focusOption]?.focus();
      setFocusOption(null);
    }
  }, [focusOption]);

  const changeType = (type: QuestionType) =>
    onChange({
      type,
      options: hasOptions(type) ? (q.options?.length ? q.options : ['Option 1', 'Option 2']) : undefined,
      scale: type === 'rating' ? (q.scale ?? 5) : undefined,
    });

  return (
    <Card>
      <section aria-label={`Question ${n}`} className="flex flex-col gap-[var(--aras-space-md)] p-[var(--aras-space-lg)]">
        <div className="flex flex-wrap items-end justify-between gap-[var(--aras-space-sm)]">
          <h3 className="text-small font-semibold text-fg-secondary">Question {n}</h3>
          <div className="w-full sm:w-56">
            <Select
              size="sm"
              label={`Type of question ${n}`}
              hideLabel
              value={q.type}
              onChange={(e) => changeType(e.target.value as QuestionType)}
              options={QUESTION_TYPES.map((t) => ({ value: t.type, label: t.label }))}
            />
          </div>
        </div>

        <Input
          ref={titleRef}
          label="Question"
          name={`q-${q.id}-title`}
          placeholder="For example, How would you rate the training?"
          value={q.title}
          error={errors?.title}
          required
          onChange={(e) => onChange({ title: e.target.value })}
        />
        <Input
          label="Help text (optional)"
          value={q.description ?? ''}
          onChange={(e) => onChange({ description: e.target.value })}
        />

        {hasOptions(q.type) && (
          <fieldset
            className="flex flex-col gap-[var(--aras-space-xs)]"
            aria-describedby={errors?.options ? `q-${q.id}-opt-err` : undefined}
          >
            <legend className="pb-[var(--aras-space-xs)] text-small font-medium text-fg">Options</legend>
            <ol className="flex flex-col gap-[var(--aras-space-xs)]">
              {(q.options ?? []).map((opt, i) => (
                <li key={i} className="flex items-center gap-[var(--aras-space-xs)]">
                  <div className="flex-1">
                    <Input
                      ref={(el) => {
                        optionRefs.current[i] = el;
                      }}
                      size="sm"
                      label={`Option ${i + 1}`}
                      hideLabel
                      name={`q-${q.id}-opt-${i}`}
                      value={opt}
                      aria-invalid={errors?.options ? true : undefined}
                      onChange={(e) => onChange({ options: (q.options ?? []).map((o, j) => (j === i ? e.target.value : o)) })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          onChange({ options: [...(q.options ?? []), ''] });
                          setFocusOption((q.options ?? []).length);
                        }
                      }}
                    />
                  </div>
                  <Button
                    variant="tertiary"
                    size="icon-sm"
                    aria-label={`Remove option ${i + 1}${opt ? `, ${opt}` : ''}`}
                    disabled={(q.options ?? []).length <= 2}
                    onClick={() => onChange({ options: (q.options ?? []).filter((_, j) => j !== i) })}
                    className="text-fg-secondary"
                  >
                    <XIcon className="size-4" />
                  </Button>
                </li>
              ))}
            </ol>
            {errors?.options && (
              <p id={`q-${q.id}-opt-err`} className="text-small text-danger-fg">
                {errors.options}
              </p>
            )}
            <div>
              <Button
                variant="tertiary"
                size="sm"
                leftIcon={<PlusIcon />}
                onClick={() => {
                  onChange({ options: [...(q.options ?? []), ''] });
                  setFocusOption((q.options ?? []).length);
                }}
              >
                Add option
              </Button>
            </div>
          </fieldset>
        )}

        {q.type === 'rating' && (
          <div className="sm:w-56">
            <Select
              label="Scale"
              value={String(q.scale ?? 5)}
              onChange={(e) => onChange({ scale: Number(e.target.value) as 3 | 5 | 10 })}
              options={[
                { value: '3', label: '1 to 3' },
                { value: '5', label: '1 to 5' },
                { value: '10', label: '1 to 10' },
              ]}
            />
          </div>
        )}
        {PREVIEW[q.type] && <p className="text-small text-fg-secondary">{PREVIEW[q.type]}</p>}

        <div className="flex flex-wrap items-center justify-between gap-[var(--aras-space-sm)] border-t border-border pt-[var(--aras-space-md)]">
          <SwitchField label="Required" checked={q.required} onCheckedChange={(required) => onChange({ required })} />
          <div className="flex flex-wrap items-center gap-[var(--aras-space-2xs)]">
            <Button
              variant="tertiary"
              size="icon-sm"
              aria-label={`Move question ${n} up`}
              disabled={index === 0}
              onClick={() => onMove(-1)}
              className="text-fg"
            >
              <ChevronUpIcon className="size-4" />
            </Button>
            <Button
              variant="tertiary"
              size="icon-sm"
              aria-label={`Move question ${n} down`}
              disabled={index === total - 1}
              onClick={() => onMove(1)}
              className="text-fg"
            >
              <ChevronDownIcon className="size-4" />
            </Button>
            <Button variant="tertiary" size="sm" onClick={onDuplicate} aria-label={`Duplicate question ${n}`}>
              Duplicate
            </Button>
            <Button
              variant="tertiary"
              size="icon-sm"
              aria-label={`Delete question ${n}`}
              onClick={onDelete}
              className="text-danger-fg"
            >
              <TrashIcon className="size-4" />
            </Button>
          </div>
        </div>
      </section>
    </Card>
  );
});
