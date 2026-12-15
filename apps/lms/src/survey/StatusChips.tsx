import { AlertCircleIcon, CheckCircleIcon, Chip, ClockIcon, PencilIcon, PlayIcon, XCircleIcon } from '@tamilarasan/aras-ui';
import { MY_STATUS_LABEL, STATUS_LABEL, type MyStatus, type SurveyStatus } from './types';

const admin = {
  draft: { intent: 'neutral', icon: <PencilIcon /> },
  scheduled: { intent: 'info', icon: <ClockIcon /> },
  active: { intent: 'success', icon: <PlayIcon /> },
  closed: { intent: 'neutral', icon: <CheckCircleIcon /> },
} as const;

export function SurveyStatusChip({ status }: { status: SurveyStatus }) {
  return (
    <Chip size="sm" intent={admin[status].intent} icon={admin[status].icon}>
      {STATUS_LABEL[status]}
    </Chip>
  );
}

const mine = {
  upcoming: { intent: 'info', icon: <ClockIcon /> },
  'to-do': { intent: 'warning', icon: <AlertCircleIcon /> },
  'in-progress': { intent: 'primary', icon: <PencilIcon /> },
  completed: { intent: 'success', icon: <CheckCircleIcon /> },
  missed: { intent: 'neutral', icon: <XCircleIcon /> },
} as const;

export function MyStatusChip({ status }: { status: MyStatus }) {
  return (
    <Chip size="sm" intent={mine[status].intent} icon={mine[status].icon}>
      {MY_STATUS_LABEL[status]}
    </Chip>
  );
}
