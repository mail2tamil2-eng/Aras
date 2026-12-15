export type QuestionType = 'single' | 'multiple' | 'dropdown' | 'rating' | 'text' | 'date' | 'time';

export const QUESTION_TYPES: { type: QuestionType; label: string; hint: string }[] = [
  { type: 'single', label: 'Single choice', hint: 'Pick one option' },
  { type: 'multiple', label: 'Multiple choice', hint: 'Pick one or more options' },
  { type: 'dropdown', label: 'Dropdown', hint: 'Pick one from a list' },
  { type: 'rating', label: 'Rating scale', hint: '1 to 3, 5 or 10' },
  { type: 'text', label: 'Open text', hint: 'Written answer' },
  { type: 'date', label: 'Date', hint: 'Pick a date' },
  { type: 'time', label: 'Time', hint: 'Pick a time' },
];

export const hasOptions = (t: QuestionType) => t === 'single' || t === 'multiple' || t === 'dropdown';

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
  scale?: 3 | 5 | 10;
}

export interface Audience {
  all: boolean;
  learners: string[];
  cohorts: string[];
  departments: string[];
  designations: string[];
  excluded: string[];
}

export type Answer = string | string[];

export interface SurveyResponse {
  id: string;
  /** Learner id, or null when the survey is anonymous. */
  learnerId: string | null;
  anonId: string;
  submittedAt: string;
  answers: Record<string, Answer>;
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  isTemplate: boolean;
  /** Drafts are not sent. A published survey is scheduled, active or closed by its dates. */
  published: boolean;
  start: string; // 'YYYY-MM-DDTHH:mm' local
  end: string;
  reminderDays: number; // 0 = no reminders
  anonymous: boolean;
  audience: Audience;
  questions: Question[];
  createdOn: string;
  responses: SurveyResponse[];
}

export type SurveyStatus = 'draft' | 'scheduled' | 'active' | 'closed';

export const STATUS_LABEL: Record<SurveyStatus, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  active: 'Active',
  closed: 'Closed',
};

export function surveyStatus(s: Survey, now = new Date()): SurveyStatus {
  if (!s.published) return 'draft';
  if (s.start && now < new Date(s.start)) return 'scheduled';
  if (s.end && now > new Date(s.end)) return 'closed';
  return 'active';
}

export const emptyAudience = (): Audience => ({
  all: false,
  learners: [],
  cohorts: [],
  departments: [],
  designations: [],
  excluded: [],
});

/** Learner-side state of an assigned survey. */
export type MyStatus = 'upcoming' | 'to-do' | 'in-progress' | 'completed' | 'missed';
export const MY_STATUS_LABEL: Record<MyStatus, string> = {
  upcoming: 'Opens soon',
  'to-do': 'To do',
  'in-progress': 'In progress',
  completed: 'Completed',
  missed: 'Missed',
};
