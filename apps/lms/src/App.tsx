import { CalendarIcon, FileIcon, ToastProvider } from '@tamilarasan/aras-ui';
import { AppShell, EmptyState, type AppShellNavGroup } from '@tamilarasan/aras-patterns';
import { useHashPath } from './router';
import { AdminRequestDetailPage } from './training/AdminRequestDetailPage';
import { AdminRequestsPage } from './training/AdminRequestsPage';
import { MyRequestDetailPage } from './training/MyRequestDetailPage';
import { MyRequestsPage } from './training/MyRequestsPage';
import { NewRequestPage } from './training/NewRequestPage';
import { CURRENT_USER, TrainingStoreProvider, useTrainingStore } from './training/store';

function route(path: string) {
  let m: RegExpMatchArray | null;
  if (path === '/' || path === '/admin/training-requests') return { area: 'admin', page: <AdminRequestsPage /> };
  if ((m = path.match(/^\/admin\/training-requests\/([\w-]+)$/)))
    return { area: 'admin', page: <AdminRequestDetailPage id={m[1]!} /> };
  if (path === '/training-requests') return { area: 'mine', page: <MyRequestsPage /> };
  if (path === '/training-requests/new') return { area: 'mine', page: <NewRequestPage /> };
  if ((m = path.match(/^\/training-requests\/([\w-]+)$/))) return { area: 'mine', page: <MyRequestDetailPage id={m[1]!} /> };
  return {
    area: 'none',
    page: (
      <EmptyState
        size="lg"
        title="Page not found"
        description="This link does not go anywhere."
        primaryAction={{ label: 'Go to training requests', href: '#/admin/training-requests' }}
      />
    ),
  };
}

function Shell() {
  const path = useHashPath();
  const { requests } = useTrainingStore();
  const { area, page } = route(path);
  const pending = requests.filter((r) => r.status === 'pending').length;
  const needsReply = requests.filter((r) => r.status === 'needs-info').length;

  const nav: AppShellNavGroup[] = [
    {
      label: 'Learning',
      items: [
        { label: 'My requests', href: '#/training-requests', icon: <FileIcon />, current: area === 'mine', badge: needsReply },
      ],
    },
    {
      label: 'Admin',
      items: [
        {
          label: 'Training requests',
          href: '#/admin/training-requests',
          icon: <CalendarIcon />,
          current: area === 'admin',
          badge: pending,
        },
      ],
    },
  ];

  return (
    <AppShell
      logo={
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-control bg-brand text-small font-bold text-on-primary"
        >
          L
        </span>
      }
      productName="LMS"
      workspace="Learning workspace"
      nav={nav}
      user={{ name: CURRENT_USER.name, email: CURRENT_USER.email, role: CURRENT_USER.role }}
      sidebarNote="Demo with sample data"
    >
      {page}
    </AppShell>
  );
}

export function App() {
  return (
    <ToastProvider>
      <TrainingStoreProvider>
        <Shell />
      </TrainingStoreProvider>
    </ToastProvider>
  );
}
