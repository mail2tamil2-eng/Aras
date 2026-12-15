import * as React from 'react';
import { sampleRequests } from './sampleData';
import type { ActivityEntry, RequestStatus, TrainingRequest } from './types';

/**
 * In-memory store for the demo. A real product swaps `load` and the actions for API calls;
 * the pages only use this hook, so they do not change.
 *
 * Add `?fail` to the URL hash to see the error state, e.g. #/admin/training-requests?fail
 */
type LoadState = 'loading' | 'ready' | 'error';

interface Store {
  state: LoadState;
  requests: TrainingRequest[];
  reload: () => void;
  submit: (input: Omit<TrainingRequest, 'id' | 'status' | 'submittedOn' | 'activity' | 'submittedBy'>) => TrainingRequest;
  decide: (id: string, status: Exclude<RequestStatus, 'pending'>, note?: string) => void;
  reply: (id: string, note: string, documents: string[]) => void;
}

export const CURRENT_USER = { name: 'Priya Raman', email: 'priya@example.com', role: 'Manager and L&D admin' };

const StoreContext = React.createContext<Store | null>(null);

const now = () => new Date().toISOString();
const today = () => now().slice(0, 10);

export function TrainingStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<LoadState>('loading');
  const [requests, setRequests] = React.useState<TrainingRequest[]>([]);

  const reload = React.useCallback(() => {
    setState('loading');
    const fail = window.location.hash.includes('fail');
    const t = window.setTimeout(() => {
      if (fail) setState('error');
      else {
        setRequests((current) => (current.length ? current : sampleRequests));
        setState('ready');
      }
    }, 600);
    return () => window.clearTimeout(t);
  }, []);

  React.useEffect(() => reload(), [reload]);

  const store = React.useMemo<Store>(
    () => ({
      state,
      requests,
      reload,
      submit: (input) => {
        const created: TrainingRequest = {
          ...input,
          id: `TR-${101 + requests.length}`,
          status: 'pending',
          submittedBy: { name: CURRENT_USER.name, email: CURRENT_USER.email },
          submittedOn: today(),
          activity: [{ at: now(), by: CURRENT_USER.name, action: 'submitted' }],
        };
        setRequests((list) => [created, ...list]);
        return created;
      },
      decide: (id, status, note) => {
        const action: ActivityEntry['action'] = status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'asked-for-info';
        setRequests((list) =>
          list.map((r) => (r.id === id ? { ...r, status, activity: [...r.activity, { at: now(), by: 'L&D admin', action, note }] } : r)),
        );
      },
      reply: (id, note, documents) => {
        setRequests((list) =>
          list.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: 'pending',
                  documents: [...r.documents, ...documents],
                  activity: [...r.activity, { at: now(), by: r.submittedBy.name, action: 'replied', note }],
                }
              : r,
          ),
        );
      },
    }),
    [state, requests, reload],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useTrainingStore() {
  const store = React.useContext(StoreContext);
  if (!store) throw new Error('useTrainingStore must be used inside TrainingStoreProvider');
  return store;
}
