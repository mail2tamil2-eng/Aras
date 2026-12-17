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

export function activity(period: Period): ActivityPoint[] {
  const days = Number(period);
  const r = rng(days * 97);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(today.getTime() - (days - 1 - i) * 86_400_000);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const logins = Math.round((weekend ? 18 : 42) + r() * 22);
    return { date, logins, completions: Math.round(logins * (0.35 + r() * 0.25)) };
  });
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

/** Splits each format's hours over the last 7 days (sample pattern: less at weekends). */
export function dailyLearningHours(hours: { label: string; hours: number }[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weights = [
    [0.2, 0.18, 0.16, 0.2, 0.14, 0.06, 0.06],
    [0, 0.45, 0, 0, 0.55, 0, 0],
    [0.3, 0, 0.35, 0, 0.35, 0, 0],
  ];
  return Array.from({ length: 7 }, (_, d) => {
    const date = new Date(today.getTime() - (6 - d) * 86_400_000);
    // Weight by weekday so weekends stay light whatever today is.
    const w = (date.getDay() + 6) % 7;
    return { date, parts: hours.map((h, i) => h.hours * (weights[i % 3]![w] ?? 0)) };
  });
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
  /** Learning activity by type, for the selected period (sample numbers from the Figma design). */
  distribution: { sessions: 1248, scorm: 892, assignments: 634 },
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
  resume: {
    title: 'Data privacy essentials',
    category: 'Compliance',
    lessons: 10,
    done: 1,
    nextLesson: 'Spotting personal data',
    nextLessonMinutes: 12,
    daysLeft: 12,
  },
  progress: [
    { label: 'E-learning courses', done: 21, assigned: 140 },
    { label: 'Classroom training', done: 4, assigned: 27 },
    { label: 'Virtual training', done: 17, assigned: 104 },
  ],
  dueSoon: [
    { title: 'Network infrastructure basics', category: 'IT', lessons: 20, done: 13, daysLeft: 4 },
    { title: 'Data privacy compliance', category: 'Compliance', lessons: 11, done: 5, daysLeft: 5 },
    { title: 'Advanced security protocols', category: 'Security', lessons: 11, done: 5, daysLeft: 6 },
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
    { name: 'Anita Joseph', points: 980 },
    { name: 'Karthik Ravi', points: 910 },
  ],
  certificates: 7,
  /** Days ago each certificate was earned. */
  recentCertificates: [
    { title: 'Facilitation skills', category: 'Training delivery', earned: -12 },
    { title: 'Workplace safety basics', category: 'Compliance', earned: -27 },
    { title: 'Coaching conversations', category: 'Leadership', earned: -43 },
  ],
};

// ---- Trainer -----------------------------------------------------------------

/** Sample numbers from the Figma trainer dashboard. */
export const TRAINER = {
  /** Classroom (ILT) hours this year: delivered against planned. */
  teachingHours: { delivered: 513, planned: 540 },
  sessions: { completed: 18, upcoming: 6 },
};

// ---- Manager -----------------------------------------------------------------

/** Sample team for the manager dashboard: assigned courses, done, overdue. */
export const TEAM = [
  { name: 'Tony Mathew', assigned: 12, done: 11, overdue: 0 },
  { name: 'Steve Paul', assigned: 10, done: 7, overdue: 0 },
  { name: 'Logesh Kumar', assigned: 11, done: 6, overdue: 1 },
  { name: 'Anita Joseph', assigned: 9, done: 4, overdue: 2 },
  { name: 'Karthik Ravi', assigned: 12, done: 5, overdue: 0 },
  { name: 'Meena Suresh', assigned: 8, done: 2, overdue: 3 },
];
