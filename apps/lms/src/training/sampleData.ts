import type { TrainingRequest } from './types';

// Sample data for the demo. Names and emails are made up; example.com is a reserved domain.
type Seed = [title: string, purpose: string, audience: string, participants: number, from: string, to: string, name: string, submittedOn: string, status: TrainingRequest['status'], note?: string];

const seeds: Seed[] = [
  ['Advanced React workshop', 'Help the frontend team use hooks, context and performance tools well.', 'Frontend developers', 12, '2026-06-01', '2026-06-05', 'Priya Raman', '2026-05-10', 'pending'],
  ['Cyber security awareness', 'Teach safe habits for passwords, phishing and remote work.', 'All employees', 50, '2026-06-15', '2026-06-16', 'Arun Kumar', '2026-05-08', 'approved'],
  ['Project management basics', 'Give new project managers a shared way to plan and track work.', 'New project managers', 8, '2026-07-01', '2026-07-03', 'Meena Iyer', '2026-05-12', 'pending'],
  ['Leadership programme', 'Build coaching and decision-making skills for senior staff.', 'Senior staff', 20, '2026-08-01', '2026-08-10', 'Karthik Subramanian', '2026-05-13', 'needs-info', 'Please share the facilitator name and the budget per person.'],
  ['DevOps practices', 'Train the team on CI/CD pipelines, containers and cloud releases.', 'DevOps engineers', 10, '2026-06-20', '2026-06-22', 'Divya Natarajan', '2026-05-14', 'pending'],
  ['Machine learning basics', 'Introduce ML ideas and simple, practical use cases.', 'Data analysts', 18, '2026-07-10', '2026-07-15', 'Suresh Babu', '2026-05-11', 'approved'],
  ['UX design workshop', 'Improve design thinking and usability testing skills.', 'Developers and designers', 14, '2026-08-05', '2026-08-07', 'Lakshmi Prasad', '2026-05-15', 'pending'],
  ['Database tuning', 'Teach advanced SQL and query performance tuning.', 'Database admins', 8, '2026-06-25', '2026-06-27', 'Vignesh Rao', '2026-05-09', 'approved'],
  ['Cloud architecture', 'Learn common AWS and Azure architecture patterns.', 'Cloud engineers', 12, '2026-09-01', '2026-09-05', 'Anitha Krishnan', '2026-05-13', 'pending'],
  ['API design', 'Agree on REST and GraphQL design rules across teams.', 'Backend developers', 16, '2026-07-20', '2026-07-23', 'Ramesh Pillai', '2026-05-12', 'pending'],
  ['Blockchain introduction', 'Explore blockchain for future products.', 'Engineering leads', 6, '2026-09-10', '2026-09-11', 'Gokul Menon', '2026-05-06', 'rejected', 'Not part of this year’s technology roadmap. Please raise it again next year.'],
  ['Customer service skills', 'Help support staff handle difficult calls with care.', 'Support team', 25, '2026-07-05', '2026-07-06', 'Kavya Shankar', '2026-05-16', 'pending'],
];

const email = (name: string) => `${name.toLowerCase().split(' ')[0]}@example.com`;

/*
 * The seeds were written with May 2026 dates. Move every date by the same number of days so the
 * newest request was sent yesterday and the demo always looks current. Order and gaps stay the same.
 */
const LATEST_SEED = new Date('2026-05-16T00:00:00');
const yesterday = new Date();
yesterday.setHours(0, 0, 0, 0);
yesterday.setDate(yesterday.getDate() - 1);
const SHIFT = Math.round((yesterday.getTime() - LATEST_SEED.getTime()) / 86_400_000);
const shift = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + SHIFT);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const sampleRequests: TrainingRequest[] = seeds.map((seed, i) => {
  const [title, purpose, audience, participants, , , name, , status, note] = seed;
  const [from, to, submittedOn] = [shift(seed[4]), shift(seed[5]), shift(seed[7])];
  const activity: TrainingRequest['activity'] = [{ at: `${submittedOn}T09:30:00`, by: name, action: 'submitted' }];
  if (status === 'approved') activity.push({ at: `${submittedOn}T15:00:00`, by: 'L&D admin', action: 'approved' });
  if (status === 'rejected') activity.push({ at: `${submittedOn}T15:00:00`, by: 'L&D admin', action: 'rejected', note });
  if (status === 'needs-info') activity.push({ at: `${submittedOn}T15:00:00`, by: 'L&D admin', action: 'asked-for-info', note });
  return {
    id: `TR-${String(101 + i)}`,
    title,
    purpose,
    audience,
    participants,
    from,
    to,
    documents: i % 4 === 0 ? ['training-outline.pdf'] : [],
    details: '',
    status,
    submittedBy: { name, email: email(name) },
    submittedOn,
    activity,
  };
});
