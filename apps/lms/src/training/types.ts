export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'needs-info';

export interface ActivityEntry {
  at: string; // ISO date-time
  by: string;
  action: 'submitted' | 'approved' | 'rejected' | 'asked-for-info' | 'replied';
  note?: string;
}

export interface TrainingRequest {
  id: string;
  title: string;
  purpose: string;
  audience: string;
  participants: number;
  from: string; // ISO date
  to: string; // ISO date
  documents: string[];
  details: string;
  status: RequestStatus;
  submittedBy: { name: string; email: string };
  submittedOn: string; // ISO date
  activity: ActivityEntry[];
}

export const STATUS_LABEL: Record<RequestStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  'needs-info': 'Needs more info',
};
