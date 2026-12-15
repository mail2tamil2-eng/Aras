import * as React from 'react';
import {
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Textarea,
} from '@tamilarasan/aras-ui';
import type { RequestStatus, TrainingRequest } from './types';

export type Decision = Exclude<RequestStatus, 'pending'>;

const COPY: Record<Decision, { title: string; description: string; confirm: string; noteLabel?: string; noteHint?: string }> = {
  approved: {
    title: 'Approve this request?',
    description: 'The manager gets an email that the training is approved.',
    confirm: 'Approve request',
  },
  'needs-info': {
    title: 'Ask for more information',
    description: 'The request goes back to the manager. It returns to your queue when they reply.',
    confirm: 'Send question',
    noteLabel: 'What do you need to know?',
    noteHint: 'The manager sees this message as it is written.',
  },
  rejected: {
    title: 'Reject this request?',
    description: 'The manager is told the request is rejected. This cannot be undone.',
    confirm: 'Reject request',
    noteLabel: 'Reason for rejecting',
    noteHint: 'Be specific, so the manager knows what to change next time.',
  },
};

/**
 * One dialog for all three decisions. Reject and "ask for info" need a note;
 * approve only needs a confirmation. Reject uses the danger button.
 */
export function DecisionModal({
  request,
  decision,
  onOpenChange,
  onConfirm,
}: {
  request: TrainingRequest;
  decision: Decision | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (decision: Decision, note?: string) => void;
}) {
  const [note, setNote] = React.useState('');
  const [error, setError] = React.useState<string>();
  const noteRef = React.useRef<HTMLTextAreaElement>(null);
  const copy = decision ? COPY[decision] : null;

  React.useEffect(() => {
    setNote('');
    setError(undefined);
  }, [decision]);

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decision) return;
    if (copy?.noteLabel && !note.trim()) {
      setError(`Enter the ${decision === 'rejected' ? 'reason' : 'question'} before you send it.`);
      noteRef.current?.focus();
      return;
    }
    onConfirm(decision, note.trim() || undefined);
  };

  return (
    <Modal open={decision !== null} onOpenChange={onOpenChange}>
      {copy && decision && (
        <ModalContent size="md">
          <form onSubmit={confirm} noValidate>
            <ModalHeader>
              <ModalTitle>{copy.title}</ModalTitle>
              <ModalDescription>
                <span className="font-semibold text-fg">{request.title}</span>. {copy.description}
              </ModalDescription>
            </ModalHeader>
            {copy.noteLabel && (
              <ModalBody>
                <Textarea
                  ref={noteRef}
                  label={copy.noteLabel}
                  hint={copy.noteHint}
                  required
                  rows={4}
                  value={note}
                  error={error}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (error) setError(undefined);
                  }}
                />
              </ModalBody>
            )}
            <ModalFooter>
              <ModalClose asChild>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit" variant={decision === 'rejected' ? 'danger' : 'primary'}>
                {copy.confirm}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      )}
    </Modal>
  );
}
