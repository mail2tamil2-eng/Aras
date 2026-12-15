import { toLocalInput } from '../shared/format';
import { emptyAudience, type Answer, type Audience, type Question, type Survey, type SurveyResponse } from './types';

// Sample data for the demo. People are made up; dates are relative to today so the demo always has
// active, scheduled and closed surveys.

export interface Learner {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  cohorts: string[];
}

export const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Sales',
  'Human resources',
  'Finance',
  'Learning and development',
];
export const DESIGNATIONS = [
  'Developer',
  'Designer',
  'Team lead',
  'Product manager',
  'Sales executive',
  'HR partner',
  'Analyst',
  'L&D manager',
];
export const COHORTS = ['React fundamentals', 'New joiners', 'Leadership track', 'Data essentials'];

const people: [string, string, string, string[]][] = [
  ['Priya Raman', 'Learning and development', 'L&D manager', ['React fundamentals', 'Leadership track']],
  ['Arun Kumar', 'Engineering', 'Developer', ['React fundamentals']],
  ['Meena Iyer', 'Product', 'Product manager', ['Leadership track']],
  ['Karthik Subramanian', 'Engineering', 'Team lead', ['Leadership track']],
  ['Divya Natarajan', 'Engineering', 'Developer', ['React fundamentals', 'New joiners']],
  ['Suresh Babu', 'Finance', 'Analyst', ['Data essentials']],
  ['Lakshmi Prasad', 'Design', 'Designer', ['React fundamentals']],
  ['Vignesh Rao', 'Engineering', 'Developer', ['Data essentials']],
  ['Anitha Krishnan', 'Human resources', 'HR partner', ['Leadership track']],
  ['Ramesh Pillai', 'Sales', 'Sales executive', []],
  ['Gokul Menon', 'Engineering', 'Team lead', ['Leadership track']],
  ['Kavya Shankar', 'Sales', 'Sales executive', ['New joiners']],
  ['Nandhini Ravi', 'Design', 'Designer', ['New joiners']],
  ['Harish Venkat', 'Engineering', 'Developer', ['React fundamentals']],
  ['Revathi Mohan', 'Finance', 'Analyst', ['Data essentials']],
  ['Sanjay Gopal', 'Product', 'Product manager', []],
  ['Deepa Chandran', 'Human resources', 'HR partner', ['New joiners']],
  ['Bala Murugan', 'Engineering', 'Developer', ['New joiners']],
  ['Ishwarya Sekar', 'Sales', 'Team lead', ['Leadership track']],
  ['Prakash Selvam', 'Engineering', 'Developer', ['Data essentials']],
];

export const LEARNERS: Learner[] = people.map(([name, department, designation, cohorts], i) => ({
  id: `l${i + 1}`,
  name,
  email: `${name.toLowerCase().split(' ')[0]}@example.com`,
  department,
  designation,
  cohorts,
}));

export const ME = LEARNERS[0]!;

/** Everyone the audience reaches, minus exclusions. */
export function audienceMembers(a: Audience): Learner[] {
  const inc = (l: Learner) =>
    a.all ||
    a.learners.includes(l.id) ||
    a.departments.includes(l.department) ||
    a.designations.includes(l.designation) ||
    l.cohorts.some((c) => a.cohorts.includes(c));
  return LEARNERS.filter((l) => inc(l) && !a.excluded.includes(l.id));
}

// ---- Question sets ---------------------------------------------------------

let qn = 0;
const q = (type: Question['type'], title: string, required: boolean, extra: Partial<Question> = {}): Question => ({
  id: `q${++qn}`,
  type,
  title,
  required,
  ...extra,
});

export const TEMPLATE_QUESTIONS = {
  tna: () => [
    q('text', 'What is your current job role?', true),
    q('dropdown', 'Which department do you belong to?', true, { options: DEPARTMENTS }),
    q('multiple', 'Which areas do you need the most training in?', true, {
      options: ['Technical or job skills', 'Communication and teamwork', 'Compliance', 'Digital tools', 'Managing people'],
    }),
    q('single', 'In the last 12 months, did a lack of training make your work harder?', true, {
      options: ['Yes, often', 'Yes, sometimes', 'Rarely', 'No'],
    }),
    q('multiple', 'How do you prefer to learn?', true, { options: ['Classroom', 'Live online', 'Self-paced e-learning'] }),
    q('rating', 'How confident are you in your current role?', true, { scale: 5 }),
    q('text', 'Which skills are missing in your role today?', false),
    q('text', 'Anything else you would like to share?', false),
  ],
  feedback: () => [
    q('rating', 'How would you rate the training overall?', true, { scale: 5 }),
    q('rating', 'How would you rate the trainer?', true, { scale: 5 }),
    q('single', 'Was the content relevant to your job?', true, {
      options: ['Very relevant', 'Somewhat relevant', 'Not relevant'],
    }),
    q('text', 'What did you like most?', false),
    q('text', 'What should we improve?', false),
  ],
  skills: () => [
    q('multiple', 'Which programming languages do you use?', true, {
      options: ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Other'],
    }),
    q('rating', 'Rate your frontend experience', true, { scale: 5 }),
    q('rating', 'Rate your backend experience', true, { scale: 5 }),
    q('text', 'Describe a hard technical problem you solved recently', false),
  ],
};

// ---- Deterministic sample responses ----------------------------------------

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEXT_ANSWERS = [
  'More hands-on practice with real projects.',
  'Shorter sessions spread over a few weeks.',
  'Examples from our own products would help.',
  'Clear next steps after the course.',
  'Time to practise during work hours.',
];

function answerFor(question: Question, r: () => number, at: Date, learner: { designation: string; department: string }): Answer {
  const pick = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)]!;
  switch (question.type) {
    case 'single':
    case 'dropdown':
      return question.title.includes('department') ? learner.department : pick(question.options ?? []);
    case 'multiple': {
      const chosen = (question.options ?? []).filter(() => r() < 0.4);
      return chosen.length ? chosen : [pick(question.options ?? [])];
    }
    case 'rating': {
      const max = question.scale ?? 5;
      return String(Math.min(max, Math.max(1, Math.round(max * (0.55 + r() * 0.45)))));
    }
    case 'text':
      if (question.title.includes('job role')) return learner.designation;
      return question.required || r() < 0.6 ? pick(TEXT_ANSWERS) : '';
    case 'date':
      return at.toISOString().slice(0, 10);
    case 'time':
      return '10:00';
  }
}

function makeResponses(
  seed: number,
  s: Pick<Survey, 'audience' | 'questions' | 'anonymous' | 'start'>,
  rate: number,
  skip: string[] = [],
): SurveyResponse[] {
  const r = rng(seed);
  const start = new Date(s.start).getTime();
  return audienceMembers(s.audience)
    .filter((l) => !skip.includes(l.id) && r() < rate)
    .map((l, i) => {
      const at = new Date(start + (i + 1) * 9 * 3_600_000 + Math.floor(r() * 3_600_000));
      const answers: Record<string, Answer> = {};
      for (const question of s.questions) {
        const a = answerFor(question, r, at, l);
        if (a !== '') answers[question.id] = a;
      }
      return {
        id: `${seed}-${l.id}`,
        learnerId: s.anonymous ? null : l.id,
        anonId: `ANON-${String(1000 + seed * 37 + i).slice(-4)}`,
        submittedAt: at.toISOString(),
        answers,
      };
    });
}

// ---- Surveys ---------------------------------------------------------------

const day = 86_400_000;
const at = (offsetDays: number, hour: number) => {
  const d = new Date(Date.now() + offsetDays * day);
  d.setHours(hour, 0, 0, 0);
  return toLocalInput(d);
};
const created = (offsetDays: number) => new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);
const aud = (a: Partial<Audience>): Audience => ({ ...emptyAudience(), ...a });

type Seed = Omit<Survey, 'responses' | 'isTemplate' | 'createdOn'> & {
  createdOn: number;
  rate?: number;
  skip?: string[];
  mine?: 'completed';
};

const seeds: Seed[] = [
  {
    id: 'SV-201',
    title: 'Training needs analysis',
    description: 'Find out which training each team needs this quarter.',
    published: true,
    start: at(-10, 9),
    end: at(12, 18),
    reminderDays: 3,
    anonymous: false,
    audience: aud({ all: true }),
    questions: TEMPLATE_QUESTIONS.tna(),
    createdOn: -12,
    rate: 0.55,
    skip: ['l1'],
  },
  {
    id: 'SV-202',
    title: 'Workplace wellbeing pulse',
    description: 'A two-minute check on workload and wellbeing.',
    published: true,
    start: at(-2, 9),
    end: at(4, 18),
    reminderDays: 1,
    anonymous: true,
    audience: aud({ all: true }),
    questions: [
      q('rating', 'How manageable was your workload this month?', true, { scale: 5 }),
      q('rating', 'How supported do you feel by your manager?', true, { scale: 5 }),
      q('single', 'Do you take regular breaks during the day?', true, { options: ['Yes', 'Sometimes', 'No'] }),
      q('text', 'What one change would help you most?', false),
    ],
    createdOn: -4,
    rate: 0.35,
    skip: ['l1'],
  },
  {
    id: 'SV-203',
    title: 'Post-training feedback: React fundamentals',
    description: 'Feedback from the React fundamentals cohort.',
    published: true,
    start: at(-40, 9),
    end: at(-20, 18),
    reminderDays: 2,
    anonymous: false,
    audience: aud({ cohorts: ['React fundamentals'] }),
    questions: TEMPLATE_QUESTIONS.feedback(),
    createdOn: -42,
    rate: 0.85,
    mine: 'completed',
  },
  {
    id: 'SV-204',
    title: 'Onboarding experience',
    description: 'How new joiners found their first month.',
    published: true,
    start: at(-5, 9),
    end: at(25, 18),
    reminderDays: 3,
    anonymous: true,
    audience: aud({ cohorts: ['New joiners'] }),
    questions: [
      q('rating', 'How was your first week overall?', true, { scale: 5 }),
      q('single', 'Did you have the tools you needed on day one?', true, { options: ['Yes', 'Most of them', 'No'] }),
      q('multiple', 'Which onboarding parts helped most?', false, {
        options: ['Buddy', 'Welcome session', 'Handbook', 'Team lunch'],
      }),
      q('text', 'What should we change for the next group?', false),
    ],
    createdOn: -7,
    rate: 0.6,
  },
  {
    id: 'SV-205',
    title: 'Technical skills assessment',
    description: 'Map skill gaps in the engineering team.',
    published: true,
    start: at(7, 9),
    end: at(21, 18),
    reminderDays: 5,
    anonymous: false,
    audience: aud({ departments: ['Engineering'] }),
    questions: TEMPLATE_QUESTIONS.skills(),
    createdOn: -3,
  },
  {
    id: 'SV-206',
    title: 'Compliance knowledge check',
    description: 'Check awareness of the updated data protection policy.',
    published: true,
    start: at(10, 9),
    end: at(40, 18),
    reminderDays: 7,
    anonymous: false,
    audience: aud({ all: true }),
    questions: [
      q('single', 'Who is the data protection contact for your team?', true, {
        options: ['My manager', 'The DPO', 'IT helpdesk', 'Not sure'],
      }),
      q('single', 'How long can we keep candidate data?', true, { options: ['6 months', '1 year', 'Forever', 'Not sure'] }),
      q('date', 'When did you last complete compliance training?', false),
    ],
    createdOn: -1,
  },
  {
    id: 'SV-207',
    title: 'Digital tools adoption',
    description: 'How teams use the new collaboration tools.',
    published: true,
    start: at(-60, 9),
    end: at(-30, 18),
    reminderDays: 0,
    anonymous: false,
    audience: aud({ departments: ['Engineering', 'Design'] }),
    questions: [
      q('rating', 'How comfortable are you with the new tools?', true, { scale: 10 }),
      q('multiple', 'Which tools do you use every week?', true, { options: ['Chat', 'Video calls', 'Whiteboard', 'Wiki'] }),
      q('text', 'What slows you down?', false),
    ],
    createdOn: -62,
    rate: 0.8,
  },
  {
    id: 'SV-208',
    title: 'Leadership development survey',
    description: 'Find leadership skill gaps for team leads.',
    published: false,
    start: '',
    end: '',
    reminderDays: 2,
    anonymous: false,
    audience: aud({ designations: ['Team lead'] }),
    questions: [
      q('multiple', 'Which leadership skills do you want to build?', true, {
        options: ['Giving feedback', 'Coaching', 'Planning', 'Hiring'],
      }),
      q('rating', 'How confident are you leading your team?', true, { scale: 5 }),
    ],
    createdOn: -2,
  },
  {
    id: 'SV-209',
    title: 'Sales enablement needs',
    description: 'Training the sales team needs before the next quarter.',
    published: false,
    start: '',
    end: '',
    reminderDays: 4,
    anonymous: false,
    audience: aud({ departments: ['Sales'] }),
    questions: [],
    createdOn: 0,
  },
];

export const sampleSurveys: Survey[] = seeds.map(({ rate = 0, skip, mine, createdOn, ...s }, i) => {
  const responses = s.published && rate > 0 ? makeResponses(i + 1, s, rate, ['l1', ...(skip ?? [])]) : [];
  if (mine === 'completed') responses.push(...makeResponses(99, { ...s, audience: aud({ learners: ['l1'] }) }, 1));
  return { ...s, isTemplate: false, createdOn: created(createdOn), responses };
});

export const sampleTemplates: Survey[] = [
  {
    id: 'TPL-1',
    title: 'Training needs analysis',
    description: 'Eight questions to find training needs and skill gaps.',
    questions: TEMPLATE_QUESTIONS.tna(),
  },
  {
    id: 'TPL-2',
    title: 'Post-training feedback',
    description: 'Five questions to collect feedback after a course.',
    questions: TEMPLATE_QUESTIONS.feedback(),
  },
  {
    id: 'TPL-3',
    title: 'Technical skills assessment',
    description: 'Four questions to map technical skills.',
    questions: TEMPLATE_QUESTIONS.skills(),
  },
].map((t) => ({
  ...t,
  isTemplate: true,
  published: false,
  start: '',
  end: '',
  reminderDays: 3,
  anonymous: false,
  audience: emptyAudience(),
  createdOn: created(-90),
  responses: [],
}));

/** Priya started the training needs analysis but has not submitted it. */
export const sampleDrafts: Record<string, Record<string, Answer>> = (() => {
  const s = sampleSurveys[0]!;
  return { [s.id]: { [s.questions[0]!.id]: ME.designation, [s.questions[1]!.id]: ME.department } };
})();
