import { AlertCircleIcon, CheckCircleIcon, ClockIcon, Chip, XCircleIcon } from '@tamilarasan/aras-ui';
import { STATUS_LABEL, type RequestStatus } from './types';

const intent = { pending: 'warning', approved: 'success', rejected: 'danger', 'needs-info': 'info' } as const;
const icon = {
  pending: <ClockIcon />,
  approved: <CheckCircleIcon />,
  rejected: <XCircleIcon />,
  'needs-info': <AlertCircleIcon />,
};

/** Status with icon and words, never colour alone. */
export function StatusChip({ status, size = 'sm' }: { status: RequestStatus; size?: 'sm' | 'md' }) {
  return (
    <Chip size={size} intent={intent[status]} icon={icon[status]}>
      {STATUS_LABEL[status]}
    </Chip>
  );
}
