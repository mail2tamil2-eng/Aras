import {
  CalendarIcon,
  CheckCircleIcon,
  FileIcon,
  HomeIcon,
  LayoutGridIcon,
  QuoteIcon,
  ToastProvider,
  TrendUpIcon,
  UserIcon,
} from '@tamilarasan/aras-ui';
import { AppShell, EmptyState, type AppShellNavGroup } from '@tamilarasan/aras-patterns';
import { AdminDashboardPage } from './dashboard/AdminDashboardPage';
import { LearnerHomePage } from './dashboard/LearnerHomePage';
import { TrainerDashboardPage } from './dashboard/TrainerDashboardPage';
import { ManagerDashboardPage } from './dashboard/ManagerDashboardPage';
import { useHashPath } from './router';
import { AdminRequestDetailPage } from './training/AdminRequestDetailPage';
import { AdminRequestsPage } from './training/AdminRequestsPage';
import { MyRequestDetailPage } from './training/MyRequestDetailPage';
import { MyRequestsPage } from './training/MyRequestsPage';
import { NewRequestPage } from './training/NewRequestPage';
import { CURRENT_USER, TrainingStoreProvider, useTrainingStore } from './training/store';
import { AdminSurveysPage } from './survey/AdminSurveysPage';
import { MyResponsePage } from './survey/MyResponsePage';
import { MySurveysPage } from './survey/MySurveysPage';
import { SurveyBuilderPage } from './survey/SurveyBuilderPage';
import { SurveyResultsPage } from './survey/SurveyResultsPage';
import { SurveyStoreProvider, useMySurveys } from './survey/store';
import { TakeSurveyPage } from './survey/TakeSurveyPage';

function route(path: string) {
  let m: RegExpMatchArray | null;
  if (path === '/' || path === '/admin') return { area: 'admin-dashboard', page: <AdminDashboardPage /> };
  if (path === '/home') return { area: 'home', page: <LearnerHomePage /> };
  if (path === '/manager') return { area: 'manager', page: <ManagerDashboardPage /> };
  if (path === '/trainer') return { area: 'trainer', page: <TrainerDashboardPage /> };
  if (path === '/admin/training-requests') return { area: 'admin', page: <AdminRequestsPage /> };
  if ((m = path.match(/^\/admin\/training-requests\/([\w-]+)$/)))
    return { area: 'admin', page: <AdminRequestDetailPage id={m[1]!} /> };
  if (path === '/training-requests') return { area: 'mine', page: <MyRequestsPage /> };
  if (path === '/training-requests/new') return { area: 'mine', page: <NewRequestPage /> };
  if ((m = path.match(/^\/training-requests\/([\w-]+)$/))) return { area: 'mine', page: <MyRequestDetailPage id={m[1]!} /> };
  if (path === '/admin/surveys') return { area: 'admin-surveys', page: <AdminSurveysPage /> };
  if (path === '/admin/surveys/new') return { area: 'admin-surveys', page: <SurveyBuilderPage key="new" /> };
  if ((m = path.match(/^\/admin\/surveys\/([\w-]+)\/edit$/)))
    return { area: 'admin-surveys', page: <SurveyBuilderPage key={m[1]} id={m[1]!} /> };
  if ((m = path.match(/^\/admin\/surveys\/([\w-]+)$/))) return { area: 'admin-surveys', page: <SurveyResultsPage id={m[1]!} /> };
  if (path === '/surveys') return { area: 'my-surveys', page: <MySurveysPage /> };
  if ((m = path.match(/^\/surveys\/([\w-]+)\/take$/)))
    return { area: 'my-surveys', page: <TakeSurveyPage key={m[1]} id={m[1]!} /> };
  if ((m = path.match(/^\/surveys\/([\w-]+)\/response$/))) return { area: 'my-surveys', page: <MyResponsePage id={m[1]!} /> };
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
  const surveysToDo = useMySurveys().filter((m) => m.status === 'to-do' || m.status === 'in-progress').length;

  const nav: AppShellNavGroup[] = [
    {
      label: 'Learning',
      items: [
        { label: 'Home', href: '#/home', icon: <HomeIcon />, current: area === 'home' },
        { label: 'My requests', href: '#/training-requests', icon: <FileIcon />, current: area === 'mine', badge: needsReply },
        { label: 'My surveys', href: '#/surveys', icon: <CheckCircleIcon />, current: area === 'my-surveys', badge: surveysToDo },
      ],
    },
    {
      label: 'Teams',
      items: [
        { label: 'Trainer dashboard', href: '#/trainer', icon: <UserIcon />, current: area === 'trainer' },
        { label: 'Manager dashboard', href: '#/manager', icon: <TrendUpIcon />, current: area === 'manager' },
      ],
    },
    {
      label: 'Admin',
      items: [
        { label: 'Dashboard', href: '#/admin', icon: <LayoutGridIcon />, current: area === 'admin-dashboard' },
        {
          label: 'Training requests',
          href: '#/admin/training-requests',
          icon: <CalendarIcon />,
          current: area === 'admin',
          badge: pending,
        },
        { label: 'Surveys', href: '#/admin/surveys', icon: <QuoteIcon />, current: area === 'admin-surveys' },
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
      contentWidth="full"
    >
      {page}
    </AppShell>
  );
}

export function App() {
  return (
    <ToastProvider>
      <TrainingStoreProvider>
        <SurveyStoreProvider>
          <Shell />
        </SurveyStoreProvider>
      </TrainingStoreProvider>
    </ToastProvider>
  );
}
