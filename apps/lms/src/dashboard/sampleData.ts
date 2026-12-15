/**
 * Sample numbers for the dashboard demo. They follow the AXle Korp "New Dashboard" designs
 * and are not real usage data. Names are made up.
 */

export type Period = '7' | '14' | '28';
export const PERIODS: { value: Period; label: string }[] = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '28', label: 'Last 28 days' },
];

// Small seeded generator so every period always shows the same numbers.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface ActivityPoint {
  date: Date;
  logins: number;
  completions: number;
}

function days(count: number, seed: number): ActivityPoint[] {
  const r = rng(seed);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(today.getTime() - (count - 1 - i) * 86_400_000);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const logins = Math.round((weekend ? 18 : 42) + r() * 22);
    return { date, logins, completions: Math.round(logins * (0.35 + r() * 0.25)) };
  });
}

/** Daily activity for the period. */
export function activity(period: Period): ActivityPoint[] {
  return compare(period).current;
}

/** The period and the one before it, to show change. */
export function compare(period: Period) {
  const n = Number(period);
  const all = days(n * 2, n * 97);
  return { current: all.slice(n), previous: all.slice(0, n) };
}

/** Hours per learner, split by format, for the chosen period. */
export function learningHours(period: Period) {
  const scale = { '7': 1, '14': 1.9, '28': 3.7 }[period];
  return [
    { label: 'E-learning', hours: 3.5 * scale },
    { label: 'Classroom', hours: 1.8 * scale },
    { label: 'Virtual', hours: 1.15 * scale },
  ];
}

export function trendingCourses(period: Period) {
  const scale = { '7': 1, '14': 1.8, '28': 3.4 }[period];
  return [
    { title: 'Cybersecurity fundamentals', enrolments: 86 },
    { title: 'Data analytics with Python', enrolments: 67 },
    { title: 'Leadership excellence', enrolments: 52 },
    { title: 'Cloud infrastructure 101', enrolments: 43 },
    { title: 'Compliance and ethics', enrolments: 31 },
  ].map((c) => ({ ...c, enrolments: Math.round(c.enrolments * scale) }));
}

export const ADMIN = {
  users: { total: 4004, active: 2051, live: 500 },
  enrolments: { completed: 312, inProgress: 187, notStarted: 94 },
  catalogue: { total: 248, active: 184, hidden: 16, upcoming: 32, expired: 18, mandatory: 83 },
  ilt: { completed: 18, upcoming: 6 },
  attention: {
    idleUsers: 142,
    overdueUsers: 56,
    notEnrolledUsers: 30,
    expiringCourses: 8,
    overdueCourses: 23,
    emptyCourses: 41,
  },
  gamification: { certificates: 56, badges: 1264 },
};

export function topLearners(period: Period) {
  const scale = { '7': 0.25, '14': 0.5, '28': 1 }[period];
  return [
    { name: 'Sarah Johnson', level: 1, points: 2840 },
    { name: 'Mike Chen', level: 2, points: 2653 },
    { name: 'Emily Davis', level: 3, points: 2490 },
  ].map((l) => ({ ...l, points: Math.round(l.points * scale) }));
}

export type EventType = 'E-learning' | 'Virtual' | 'Classroom' | 'Event';
export interface LearningEvent {
  title: string;
  type: EventType;
  start: Date;
  end: Date;
  seats?: number;
}

const at = (days: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
};

export const EVENTS: LearningEvent[] = [
  { title: 'Onboarding webinar', type: 'E-learning', start: at(2, 10), end: at(2, 11, 30), seats: 42 },
  { title: 'Safety training', type: 'Virtual', start: at(3, 11), end: at(3, 13) },
  { title: 'Product launch briefing', type: 'Event', start: at(5, 14), end: at(5, 17) },
  { title: 'Leadership workshop', type: 'Classroom', start: at(9, 9), end: at(9, 17), seats: 18 },
];

// ---- Learner -----------------------------------------------------------------

export const LEARNER = {
  resume: { title: 'Data privacy essentials', category: 'Compliance', progress: 10, lessonsLeft: 9 },
  progress: [
    { label: 'E-learning courses', done: 21, assigned: 140 },
    { label: 'Classroom training', done: 4, assigned: 27 },
    { label: 'Virtual training', done: 17, assigned: 104 },
  ],
  dueSoon: [
    { title: 'Advanced security protocols', progress: 45, daysLeft: 6 },
    { title: 'Data privacy compliance', progress: 45, daysLeft: 5 },
    { title: 'Network infrastructure basics', progress: 65, daysLeft: 4 },
  ],
  hours: [
    { label: 'E-learning', hours: 3.5 },
    { label: 'Classroom', hours: 1.8 },
    { label: 'Virtual', hours: 1.15 },
  ],
  skills: { role: 'L&D manager', achieved: 14, inProgress: 6, notStarted: 4 },
  leaderboard: [
    { name: 'Tony Mathew', points: 1450 },
    { name: 'Priya Raman', points: 1300, me: true },
    { name: 'Steve Paul', points: 1250 },
    { name: 'Logesh Kumar', points: 1050 },
  ],
  certificates: 7,
};

// ---- Admin v2 -----------------------------------------------------------------

export type CourseFormat = 'E-learning' | 'Classroom' | 'Virtual';
export interface Course {
  id: string;
  title: string;
  category: string;
  format: CourseFormat;
  owner: string;
  mandatory: boolean;
  completed: number;
  inProgress: number;
  notStarted: number;
  /** New enrolments in the last 7 days; longer periods scale from this. */
  weekly: number;
  /** New enrolments in the 7 days before that. */
  weeklyBefore: number;
}

export const COURSES: Course[] = [
  {
    id: 'C-104',
    title: 'Cybersecurity fundamentals',
    category: 'Compliance',
    format: 'E-learning',
    owner: 'Anitha Krishnan',
    mandatory: true,
    completed: 268,
    inProgress: 97,
    notStarted: 47,
    weekly: 86,
    weeklyBefore: 61,
  },
  {
    id: 'C-117',
    title: 'Data analytics with Python',
    category: 'Technical',
    format: 'Virtual',
    owner: 'Vignesh Rao',
    mandatory: false,
    completed: 74,
    inProgress: 88,
    notStarted: 21,
    weekly: 67,
    weeklyBefore: 70,
  },
  {
    id: 'C-122',
    title: 'Leadership excellence',
    category: 'Leadership',
    format: 'Classroom',
    owner: 'Karthik Subramanian',
    mandatory: false,
    completed: 41,
    inProgress: 26,
    notStarted: 12,
    weekly: 52,
    weeklyBefore: 38,
  },
  {
    id: 'C-131',
    title: 'Cloud infrastructure 101',
    category: 'Technical',
    format: 'E-learning',
    owner: 'Gokul Menon',
    mandatory: false,
    completed: 59,
    inProgress: 64,
    notStarted: 33,
    weekly: 43,
    weeklyBefore: 49,
  },
  {
    id: 'C-098',
    title: 'Compliance and ethics',
    category: 'Compliance',
    format: 'E-learning',
    owner: 'Deepa Chandran',
    mandatory: true,
    completed: 351,
    inProgress: 42,
    notStarted: 66,
    weekly: 31,
    weeklyBefore: 29,
  },
  {
    id: 'C-140',
    title: 'Customer conversations',
    category: 'Sales',
    format: 'Virtual',
    owner: 'Ishwarya Sekar',
    mandatory: false,
    completed: 18,
    inProgress: 35,
    notStarted: 9,
    weekly: 24,
    weeklyBefore: 12,
  },
];

const PERIOD_SCALE: Record<Period, number> = { '7': 1, '14': 1.8, '28': 3.4 };
export const newEnrolments = (c: Course, period: Period) => ({
  now: Math.round(c.weekly * PERIOD_SCALE[period]),
  before: Math.round(c.weeklyBefore * PERIOD_SCALE[period]),
});

/** Share of assigned courses completed, by department. */
export const DEPARTMENT_COMPLETION = [
  { department: 'Learning and development', percent: 91 },
  { department: 'Human resources', percent: 84 },
  { department: 'Finance', percent: 77 },
  { department: 'Engineering', percent: 68 },
  { department: 'Design', percent: 64 },
  { department: 'Product', percent: 59 },
  { department: 'Sales', percent: 42 },
];

export interface FeedItem {
  id: string;
  who: string;
  verb: 'completed' | 'enrolled in' | 'earned a certificate for' | 'started';
  what: string;
  at: Date;
}

const FEED_PEOPLE = [
  'Arun Kumar',
  'Meena Iyer',
  'Divya Natarajan',
  'Suresh Babu',
  'Lakshmi Prasad',
  'Harish Venkat',
  'Kavya Shankar',
  'Bala Murugan',
  'Revathi Mohan',
  'Nandhini Ravi',
];
const VERBS: FeedItem['verb'][] = ['completed', 'enrolled in', 'started', 'completed', 'earned a certificate for', 'enrolled in'];

/** Recent learner activity. `step` makes the next item for the live feed. */
export function feedItem(step: number, at: Date): FeedItem {
  const r = rng(step * 31 + 7);
  r();
  return {
    id: `f${step}`,
    who: FEED_PEOPLE[Math.floor(r() * FEED_PEOPLE.length)]!,
    verb: VERBS[Math.floor(r() * VERBS.length)]!,
    what: COURSES[Math.floor(r() * COURSES.length)]!.title,
    at,
  };
}

export function initialFeed(now = Date.now()): FeedItem[] {
  return [3, 9, 17, 34, 52].map((min, i) => feedItem(100 - i, new Date(now - min * 60_000)));
}
