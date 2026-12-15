import * as React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Form,
  FormBody,
  FormHeader,
  FormRow,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  PlusIcon,
  RadioGroup,
  RadioGroupItem,
  Select,
  Stepper,
  SwitchField,
  Textarea,
  useToast,
} from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { go, hashQuery } from '../router';
import { Callout } from '../shared/Callout';
import { without } from '../shared/format';
import { DetailSkeleton } from '../training/NotFound';
import { AudiencePicker } from './AudiencePicker';
import { QuestionEditor, validateQuestion, type QuestionErrors } from './QuestionEditor';
import { audienceMembers } from './sampleData';
import { cloneQuestions, newQuestionId, useSurveyStore } from './store';
import { QUESTION_TYPES, emptyAudience, hasOptions, surveyStatus, type Question, type QuestionType, type Survey } from './types';

type DetailField = 'title' | 'startDate' | 'endDate' | 'audience';
type DetailErrors = Partial<Record<DetailField, string>>;

const blank = (): Survey => ({
  id: '',
  title: '',
  description: '',
  isTemplate: false,
  published: false,
  start: '',
  end: '',
  reminderDays: 3,
  anonymous: false,
  audience: emptyAudience(),
  questions: [],
  createdOn: new Date().toISOString().slice(0, 10),
  responses: [],
});

const split = (v: string) => ({ date: v.slice(0, 10), time: v.slice(11, 16) });

function validateDetails(s: Survey, forPublish: boolean): DetailErrors {
  const e: DetailErrors = {};
  if (!s.title.trim()) e.title = 'Give the survey a title.';
  if (forPublish) {
    if (!s.start) e.startDate = 'Choose when the survey opens.';
    if (!s.end) e.endDate = 'Choose when the survey closes.';
    else if (s.start && s.end <= s.start) e.endDate = 'The survey must close after it opens.';
    if (audienceMembers(s.audience).length === 0) e.audience = 'Choose at least one cohort, department, designation or person.';
  }
  return e;
}

export function SurveyBuilderPage({ id }: { id?: string }) {
  const store = useSurveyStore();
  const toast = useToast();
  const [survey, setSurvey] = React.useState<Survey | null>(null);
  const [step, setStep] = React.useState<0 | 1>(0);
  const [detailErrors, setDetailErrors] = React.useState<DetailErrors>({});
  const [questionErrors, setQuestionErrors] = React.useState<Record<string, QuestionErrors>>({});
  const [summary, setSummary] = React.useState<string[]>([]);
  const [asTemplate, setAsTemplate] = React.useState(false);
  const [templateOpen, setTemplateOpen] = React.useState(false);
  const [pickedTemplate, setPickedTemplate] = React.useState('');
  const [focusQuestion, setFocusQuestion] = React.useState<string | null>(null);
  const titleRefs = React.useRef<Record<string, HTMLInputElement | null>>({});
  const pendingFocus = React.useRef<string | null>(null);
  const formRef = React.useRef<HTMLDivElement>(null);
  const summaryRef = React.useRef<HTMLDivElement>(null);

  // Load the survey, or start from a template, once the store is ready.
  React.useEffect(() => {
    if (store.state !== 'ready' || survey) return;
    if (id) {
      const existing = store.surveys.find((s) => s.id === id);
      if (existing) setSurvey({ ...existing, questions: existing.questions.map((q) => ({ ...q })) });
      return;
    }
    const t = store.templates.find((x) => x.id === hashQuery().get('template'));
    setSurvey(t ? { ...blank(), title: t.title, description: t.description, questions: cloneQuestions(t.questions) } : blank());
    if (t) setStep(0);
  }, [store.state, store.surveys, store.templates, id, survey]);

  React.useEffect(() => {
    if (focusQuestion) {
      titleRefs.current[focusQuestion]?.focus();
      setFocusQuestion(null);
    }
  }, [focusQuestion]);

  if (store.state === 'loading') return <DetailSkeleton />;
  if (id && !store.surveys.some((s) => s.id === id))
    return (
      <EmptyState
        size="lg"
        headingLevel="h2"
        title="Survey not found"
        description="It may have been deleted."
        primaryAction={{ label: 'Back to surveys', href: '#/admin/surveys' }}
      />
    );
  if (!survey) return <DetailSkeleton />;

  const status = surveyStatus(survey);
  const isLive = survey.published;
  const set = (patch: Partial<Survey>) => setSurvey((s) => (s ? { ...s, ...patch } : s));
  const start = split(survey.start);
  const end = split(survey.end);
  const setWhen = (key: 'start' | 'end', part: 'date' | 'time', v: string) => {
    const cur = split(survey[key]);
    const next = { ...cur, [part]: v };
    set({ [key]: next.date ? `${next.date}T${next.time || (key === 'start' ? '09:00' : '18:00')}` : '' });
    if (detailErrors[key === 'start' ? 'startDate' : 'endDate'])
      setDetailErrors((e) => ({ ...e, [key === 'start' ? 'startDate' : 'endDate']: undefined }));
  };
  const opensInFuture = !!survey.start && new Date(survey.start) > new Date();

  const updateQuestion = (qid: string, patch: Partial<Question>) => {
    set({ questions: survey.questions.map((q) => (q.id === qid ? { ...q, ...patch } : q)) });
    if (questionErrors[qid]) setQuestionErrors((e) => without(e, qid));
  };
  const addQuestion = (type: QuestionType) => {
    const q: Question = {
      id: newQuestionId(),
      type,
      title: '',
      required: true,
      options: hasOptions(type) ? ['Option 1', 'Option 2'] : undefined,
      scale: type === 'rating' ? 5 : undefined,
    };
    set({ questions: [...survey.questions, q] });
    pendingFocus.current = q.id; // focused when the menu closes, see AddQuestionMenu
  };
  const focusPending = () => {
    if (pendingFocus.current) titleRefs.current[pendingFocus.current]?.focus();
    pendingFocus.current = null;
  };
  const move = (i: number, dir: -1 | 1) => {
    const qs = [...survey.questions];
    [qs[i], qs[i + dir]] = [qs[i + dir]!, qs[i]!];
    set({ questions: qs });
  };

  const focusFirst = (selector: string) => formRef.current?.querySelector<HTMLElement>(selector)?.focus();

  const goToQuestions = () => {
    const e = validateDetails(survey, false);
    setDetailErrors(e);
    if (e.title) return focusFirst('[name="title"]');
    setStep(1);
    window.scrollTo(0, 0);
  };

  const save = (publish: boolean) => {
    const d = validateDetails(survey, publish);
    const qe: Record<string, QuestionErrors> = {};
    survey.questions.forEach((q) => {
      const e = validateQuestion(q);
      if (e.title || e.options) qe[q.id] = e;
    });
    const problems = [
      ...Object.values(d),
      ...(publish && survey.questions.length === 0 ? ['Add at least one question.'] : []),
      ...(Object.keys(qe).length
        ? [`${Object.keys(qe).length} question${Object.keys(qe).length > 1 ? 's need' : ' needs'} fixing.`]
        : []),
    ].filter(Boolean) as string[];
    setDetailErrors(d);
    setQuestionErrors(qe);
    setSummary(problems);
    if (problems.length) {
      if (d.title || d.startDate || d.endDate || d.audience) {
        setStep(0);
        toast({ title: 'Check the survey details', description: problems[0], intent: 'error' });
      } else {
        requestAnimationFrame(() => summaryRef.current?.focus());
        const first = survey.questions.find((q) => qe[q.id]);
        if (first)
          requestAnimationFrame(() =>
            qe[first.id]!.title ? titleRefs.current[first.id]?.focus() : focusFirst(`[name^="q-${first.id}-opt"]`),
          );
      }
      return;
    }
    const saved: Survey = { ...survey, id: survey.id || store.nextId(), published: survey.published || publish };
    store.save(saved);
    if (asTemplate) store.saveAsTemplate(saved);
    const message = !publish
      ? { title: 'Draft saved', description: 'Nobody can see it until you publish it.' }
      : isLive
        ? { title: 'Changes saved', description: 'Learners see the updated survey.' }
        : opensInFuture
          ? {
              title: 'Survey scheduled',
              description: `It opens on ${new Date(saved.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`,
            }
          : { title: 'Survey published', description: `${audienceMembers(saved.audience).length} learners can answer it now.` };
    toast({ ...message, intent: 'success' });
    go(saved.published ? `/admin/surveys/${saved.id}` : '/admin/surveys');
  };

  const primaryLabel = isLive ? 'Save changes' : opensInFuture ? 'Schedule survey' : 'Publish survey';
  const required = survey.questions.filter((q) => q.required).length;
  const reach = audienceMembers(survey.audience).length;

  return (
    <>
      <PageHeader
        title={id ? `Edit: ${survey.title || 'Untitled survey'}` : 'New survey'}
        breadcrumbs={[{ label: 'Admin' }, { label: 'Surveys', href: '#/admin/surveys' }, { label: id ? 'Edit' : 'New survey' }]}
      />
      <Stepper
        aria-label="Survey steps"
        orientation="horizontal"
        steps={[
          {
            title: 'Details and audience',
            status: step === 0 ? 'active' : Object.values(detailErrors).some(Boolean) ? 'error' : 'complete',
          },
          { title: 'Questions', status: step === 1 ? 'active' : 'pending' },
        ]}
        onStepClick={(i) => (i === 0 ? setStep(0) : goToQuestions())}
      />
      {isLive && survey.responses.length > 0 && (
        <Callout intent="warning" title={`${survey.responses.length} people have already answered`}>
          Changing questions now can make the results hard to compare. Small fixes, like typos, are fine.
        </Callout>
      )}

      <div ref={formRef} className="grid grid-cols-1 items-start gap-[var(--aras-space-lg)] lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-[var(--aras-space-lg)] lg:col-span-2">
          {step === 0 ? (
            <>
              <Form onSubmit={(e) => (e.preventDefault(), goToQuestions())} noValidate aria-label="Survey details">
                <FormHeader title="Details" />
                <FormBody>
                  <Input
                    label="Survey title"
                    name="title"
                    required
                    placeholder="For example, Training needs analysis"
                    value={survey.title}
                    error={detailErrors.title}
                    onChange={(e) => {
                      set({ title: e.target.value });
                      if (detailErrors.title) setDetailErrors((x) => ({ ...x, title: undefined }));
                    }}
                  />
                  <Textarea
                    label="Description (optional)"
                    hint="Learners see this before they start."
                    rows={3}
                    value={survey.description}
                    onChange={(e) => set({ description: e.target.value })}
                  />
                </FormBody>
              </Form>

              <Form onSubmit={(e) => e.preventDefault()} noValidate aria-label="Schedule">
                <FormHeader title="Schedule" description="Needed to publish. You can save a draft without dates." />
                <FormBody>
                  <FormRow>
                    <Input
                      label="Opens on"
                      type="date"
                      name="startDate"
                      value={start.date}
                      error={detailErrors.startDate}
                      disabled={isLive && status !== 'scheduled'}
                      onChange={(e) => setWhen('start', 'date', e.target.value)}
                    />
                    <Input
                      label="Opening time"
                      type="time"
                      value={start.time}
                      disabled={!start.date || (isLive && status !== 'scheduled')}
                      onChange={(e) => setWhen('start', 'time', e.target.value)}
                    />
                  </FormRow>
                  <FormRow>
                    <Input
                      label="Closes on"
                      type="date"
                      name="endDate"
                      min={start.date || undefined}
                      value={end.date}
                      error={detailErrors.endDate}
                      onChange={(e) => setWhen('end', 'date', e.target.value)}
                    />
                    <Input
                      label="Closing time"
                      type="time"
                      value={end.time}
                      disabled={!end.date}
                      onChange={(e) => setWhen('end', 'time', e.target.value)}
                    />
                  </FormRow>
                  <FormRow>
                    <Select
                      label="Reminders"
                      hint="Sent to people who have not answered yet."
                      value={String(survey.reminderDays)}
                      onChange={(e) => set({ reminderDays: Number(e.target.value) })}
                      options={[
                        { value: '0', label: 'No reminders' },
                        { value: '1', label: 'Every day' },
                        { value: '2', label: 'Every 2 days' },
                        { value: '3', label: 'Every 3 days' },
                        { value: '5', label: 'Every 5 days' },
                        { value: '7', label: 'Every week' },
                      ]}
                    />
                  </FormRow>
                  <SwitchField
                    label="Anonymous answers"
                    description="Admins see answers but not who gave them. You cannot turn this off after people answer."
                    checked={survey.anonymous}
                    disabled={survey.responses.length > 0}
                    onCheckedChange={(anonymous) => set({ anonymous })}
                  />
                </FormBody>
              </Form>

              <Form onSubmit={(e) => e.preventDefault()} noValidate aria-label="Audience">
                <FormHeader title="Audience" description="Choices add up. Remove people at the end with “Exclude people”." />
                <FormBody>
                  <AudiencePicker
                    value={survey.audience}
                    error={detailErrors.audience}
                    onChange={(audience) => {
                      set({ audience });
                      if (detailErrors.audience) setDetailErrors((x) => ({ ...x, audience: undefined }));
                    }}
                  />
                </FormBody>
              </Form>
            </>
          ) : (
            <>
              {summary.length > 0 && (
                <div ref={summaryRef} tabIndex={-1} className="rounded-card focus-visible:outline-2 focus-visible:outline-focus">
                  <Callout intent="danger" title="Fix these before you continue">
                    <ul className="list-disc pl-[var(--aras-space-md)]">
                      {summary.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </Callout>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-[var(--aras-space-sm)]">
                <h2 className="text-h4 text-fg">
                  Questions <span className="text-fg-secondary">({survey.questions.length})</span>
                </h2>
                <div className="flex flex-wrap gap-[var(--aras-space-xs)]">
                  <Button variant="secondary" onClick={() => setTemplateOpen(true)}>
                    Load template
                  </Button>
                  <AddQuestionMenu onAdd={addQuestion} onClosedAfterAdd={focusPending} />
                </div>
              </div>
              {survey.questions.length === 0 ? (
                <EmptyState
                  headingLevel="h3"
                  title="No questions yet"
                  description="Add your first question, or load a template and edit it."
                  className="rounded-card border border-dashed border-border-strong"
                />
              ) : (
                <ol className="flex flex-col gap-[var(--aras-space-md)]">
                  {survey.questions.map((q, i) => (
                    <li key={q.id}>
                      <QuestionEditor
                        ref={(el) => {
                          titleRefs.current[q.id] = el;
                        }}
                        question={q}
                        index={i}
                        total={survey.questions.length}
                        errors={questionErrors[q.id]}
                        onChange={(patch) => updateQuestion(q.id, patch)}
                        onMove={(dir) => move(i, dir)}
                        onDuplicate={() => {
                          const copy = { ...q, id: newQuestionId(), options: q.options ? [...q.options] : undefined };
                          const qs = [...survey.questions];
                          qs.splice(i + 1, 0, copy);
                          set({ questions: qs });
                          setFocusQuestion(copy.id);
                        }}
                        onDelete={() => {
                          set({ questions: survey.questions.filter((x) => x.id !== q.id) });
                          toast({ title: `Question ${i + 1} deleted`, intent: 'default' });
                        }}
                      />
                    </li>
                  ))}
                </ol>
              )}
              {survey.questions.length > 0 && (
                <div className="flex justify-center">
                  <AddQuestionMenu onAdd={addQuestion} onClosedAfterAdd={focusPending} />
                </div>
              )}
            </>
          )}
        </div>

        <aside aria-label="Survey summary" className="flex flex-col gap-[var(--aras-space-md)] lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Summary</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-[var(--aras-space-md)]">
              <dl className="grid grid-cols-2 gap-[var(--aras-space-sm)]">
                {[
                  ['Questions', String(survey.questions.length)],
                  ['Required', String(required)],
                  ['Audience', `${reach} ${reach === 1 ? 'person' : 'people'}`],
                  ['Answers', survey.anonymous ? 'Anonymous' : 'Named'],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-[var(--aras-space-2xs)]">
                    <dt className="text-caption text-fg-secondary">{k}</dt>
                    <dd className="text-body font-semibold text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              <SwitchField
                label="Save as template"
                description="Reuse these questions in a new survey."
                checked={asTemplate}
                onCheckedChange={setAsTemplate}
              />
              <div className="flex flex-col gap-[var(--aras-space-xs)] border-t border-border pt-[var(--aras-space-md)]">
                {step === 0 ? (
                  <Button fullWidth onClick={goToQuestions}>
                    Next: questions
                  </Button>
                ) : (
                  <Button fullWidth onClick={() => save(true)}>
                    {primaryLabel}
                  </Button>
                )}
                {!isLive && (
                  <Button fullWidth variant="secondary" onClick={() => save(false)}>
                    Save draft
                  </Button>
                )}
                {step === 1 && (
                  <Button fullWidth variant="tertiary" onClick={() => (setStep(0), window.scrollTo(0, 0))}>
                    Back to details
                  </Button>
                )}
                <Button fullWidth variant="tertiary" onClick={() => go('/admin/surveys')}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      <Modal open={templateOpen} onOpenChange={setTemplateOpen}>
        <ModalContent size="md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const t = store.templates.find((x) => x.id === pickedTemplate);
              if (!t) return;
              set({
                questions: cloneQuestions(t.questions),
                title: survey.title || t.title,
                description: survey.description || t.description,
              });
              setTemplateOpen(false);
              toast({
                title: `${t.title} loaded`,
                description: `${t.questions.length} questions added. Edit them as you need.`,
                intent: 'success',
              });
            }}
          >
            <ModalHeader>
              <ModalTitle>Load a template</ModalTitle>
              <ModalDescription>
                {survey.questions.length > 0
                  ? survey.questions.length === 1
                    ? 'This replaces your question.'
                    : `This replaces your ${survey.questions.length} questions.`
                  : 'Start from a ready set of questions.'}
              </ModalDescription>
            </ModalHeader>
            <ModalBody>
              <RadioGroup aria-label="Templates" value={pickedTemplate} onValueChange={setPickedTemplate}>
                {store.templates.map((t) => (
                  <RadioGroupItem
                    key={t.id}
                    value={t.id}
                    card
                    label={t.title}
                    description={t.description}
                    meta={`${t.questions.length} questions`}
                  />
                ))}
              </RadioGroup>
            </ModalBody>
            <ModalFooter>
              <ModalClose asChild>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit" disabled={!pickedTemplate}>
                {survey.questions.length > 0 ? 'Replace questions' : 'Load template'}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </>
  );
}

function AddQuestionMenu({ onAdd, onClosedAfterAdd }: { onAdd: (t: QuestionType) => void; onClosedAfterAdd: () => void }) {
  const added = React.useRef(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" leftIcon={<PlusIcon />}>
          Add question
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-60"
        onCloseAutoFocus={(e) => {
          // Keep focus on the new question's title instead of the menu button.
          if (!added.current) return;
          e.preventDefault();
          added.current = false;
          onClosedAfterAdd();
        }}
      >
        {QUESTION_TYPES.map((t) => (
          <DropdownMenuItem
            key={t.type}
            onSelect={() => {
              added.current = true;
              onAdd(t.type);
            }}
            className="flex flex-col items-start gap-0.5"
          >
            <span className="font-medium text-fg">{t.label}</span>
            <span className="text-caption text-fg-secondary">{t.hint}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
