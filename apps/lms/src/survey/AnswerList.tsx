import { formatDate } from '../shared/format';
import type { Answer, Question } from './types';

export function formatAnswer(q: Question, a: Answer | undefined): string {
  if (a === undefined || a === '' || (Array.isArray(a) && a.length === 0)) return '';
  if (Array.isArray(a)) return a.join(', ');
  if (q.type === 'rating') return `${a} out of ${q.scale ?? 5}`;
  if (q.type === 'date') return formatDate(a);
  return a;
}

/** Read-only list of questions and the answers one person gave. */
export function AnswerList({ questions, answers }: { questions: Question[]; answers: Record<string, Answer> }) {
  return (
    <ol className="flex flex-col divide-y divide-border">
      {questions.map((q, i) => {
        const text = formatAnswer(q, answers[q.id]);
        return (
          <li key={q.id} className="flex flex-col gap-[var(--aras-space-2xs)] py-[var(--aras-space-md)] first:pt-0 last:pb-0">
            <p className="text-small font-semibold text-fg">
              {i + 1}. {q.title}
            </p>
            <p className={text ? 'whitespace-pre-line text-body text-fg' : 'text-body italic text-fg-secondary'}>
              {text || 'Not answered'}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
