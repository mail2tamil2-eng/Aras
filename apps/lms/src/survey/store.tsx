import * as React from 'react';
import { without } from '../shared/format';
import { ME, audienceMembers, sampleDrafts, sampleSurveys, sampleTemplates } from './sampleData';
import { surveyStatus, type Answer, type MyStatus, type Question, type Survey } from './types';

/**
 * In-memory survey store for the demo. A real product swaps these actions for API calls.
 * Add `?fail` to the URL hash to see the error state.
 */
type LoadState = 'loading' | 'ready' | 'error';

interface SurveyStore {
  state: LoadState;
  reload: () => void;
  surveys: Survey[];
  templates: Survey[];
  drafts: Record<string, Record<string, Answer>>;
  save: (survey: Survey) => void;
  saveAsTemplate: (survey: Survey) => void;
  remove: (id: string) => void;
  duplicate: (id: string) => Survey | undefined;
  saveDraft: (surveyId: string, answers: Record<string, Answer>) => void;
  clearDraft: (surveyId: string) => void;
  submit: (surveyId: string, answers: Record<string, Answer>) => void;
  nextId: () => string;
}

const Ctx = React.createContext<SurveyStore | null>(null);

export const newQuestionId = () => `q-${Math.random().toString(36).slice(2, 9)}`;
export const cloneQuestions = (qs: Question[]) =>
  qs.map((q) => ({ ...q, id: newQuestionId(), options: q.options ? [...q.options] : undefined }));

export function SurveyStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<LoadState>('loading');
  const [surveys, setSurveys] = React.useState<Survey[]>([]);
  const [templates, setTemplates] = React.useState<Survey[]>([]);
  const [drafts, setDrafts] = React.useState<Record<string, Record<string, Answer>>>({});
  const counter = React.useRef(210);

  const reload = React.useCallback(() => {
    setState('loading');
    const fail = window.location.hash.includes('fail');
    const t = window.setTimeout(() => {
      if (fail) return setState('error');
      setSurveys((c) => (c.length ? c : sampleSurveys));
      setTemplates((c) => (c.length ? c : sampleTemplates));
      setDrafts((c) => (Object.keys(c).length ? c : sampleDrafts));
      setState('ready');
    }, 600);
    return () => window.clearTimeout(t);
  }, []);
  React.useEffect(() => reload(), [reload]);

  const value = React.useMemo<SurveyStore>(
    () => ({
      state,
      reload,
      surveys,
      templates,
      drafts,
      nextId: () => `SV-${counter.current++}`,
      save: (survey) =>
        setSurveys((list) =>
          list.some((s) => s.id === survey.id) ? list.map((s) => (s.id === survey.id ? survey : s)) : [survey, ...list],
        ),
      saveAsTemplate: (survey) =>
        setTemplates((list) => [
          {
            ...survey,
            id: `TPL-${list.length + 1}`,
            isTemplate: true,
            published: false,
            responses: [],
            questions: cloneQuestions(survey.questions),
          },
          ...list,
        ]),
      remove: (id) => setSurveys((list) => list.filter((s) => s.id !== id)),
      duplicate: (id) => {
        const src = surveys.find((s) => s.id === id);
        if (!src) return undefined;
        const copy: Survey = {
          ...src,
          id: `SV-${counter.current++}`,
          title: `${src.title} (copy)`,
          published: false,
          responses: [],
          questions: cloneQuestions(src.questions),
          createdOn: new Date().toISOString().slice(0, 10),
        };
        setSurveys((list) => [copy, ...list]);
        return copy;
      },
      saveDraft: (surveyId, answers) => setDrafts((d) => ({ ...d, [surveyId]: answers })),
      clearDraft: (surveyId) => setDrafts((d) => without(d, surveyId)),
      submit: (surveyId, answers) => {
        setSurveys((list) =>
          list.map((s) =>
            s.id === surveyId
              ? {
                  ...s,
                  responses: [
                    ...s.responses,
                    {
                      id: `${surveyId}-${ME.id}`,
                      learnerId: s.anonymous ? null : ME.id,
                      anonId: `ANON-${1000 + s.responses.length}`,
                      submittedAt: new Date().toISOString(),
                      answers,
                    },
                  ],
                }
              : s,
          ),
        );
        setDrafts((d) => without(d, surveyId));
      },
    }),
    [state, reload, surveys, templates, drafts],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSurveyStore() {
  const s = React.useContext(Ctx);
  if (!s) throw new Error('useSurveyStore must be used inside SurveyStoreProvider');
  return s;
}

// ---- Learner view -----------------------------------------------------------

export interface MySurvey {
  survey: Survey;
  status: MyStatus;
  answered: number;
}

/** Surveys sent to the signed-in learner, with their own progress. */
export function useMySurveys(): MySurvey[] {
  const { surveys, drafts } = useSurveyStore();
  return React.useMemo(
    () =>
      surveys
        .filter((s) => s.published && audienceMembers(s.audience).some((l) => l.id === ME.id))
        .map((survey) => {
          const done = !!myResponse(survey);
          const draft = drafts[survey.id];
          const answered = draft ? Object.keys(draft).length : 0;
          const s = surveyStatus(survey);
          const status: MyStatus = done
            ? 'completed'
            : s === 'scheduled'
              ? 'upcoming'
              : s === 'closed'
                ? 'missed'
                : draft
                  ? 'in-progress'
                  : 'to-do';
          return { survey, status, answered };
        }),
    [surveys, drafts],
  );
}

export function myResponse(survey: Survey) {
  // Response ids end with the learner id, also when the survey is anonymous (the id is never shown).
  return survey.responses.find((r) => r.id.endsWith(`-${ME.id}`));
}
