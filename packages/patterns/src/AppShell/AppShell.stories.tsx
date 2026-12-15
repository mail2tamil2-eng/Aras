import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  CalendarIcon,
  Chip,
  FileIcon,
  PlayIcon,
  PlusIcon,
  SparkleIcon,
  UserIcon,
  CheckCircleIcon,
  SearchIcon,
  InfoIcon,
} from '@tamilarasan/aras-ui';
import { AppShell, type AppShellNavGroup } from './AppShell';
import { PageHeader } from '../PageHeader/PageHeader';
import { StatsCard } from '../StatsCard/StatsCard';
import { DataTable, type DataTableColumn } from '../DataTable/DataTable';
import { EmptyState } from '../EmptyState/EmptyState';

const nav: AppShellNavGroup[] = [
  {
    items: [
      {
        label: 'Dashboard',
        href: '#',
        icon: <CheckCircleIcon />,
        current: true,
      },
      { label: 'My courses', href: '#', icon: <PlayIcon /> },
    ],
  },
  {
    label: 'Admin',
    items: [
      {
        label: 'Training requests',
        href: '#',
        icon: <CalendarIcon />,
        badge: 4,
      },
      { label: 'Surveys', href: '#', icon: <FileIcon /> },
      { label: 'Users', href: '#', icon: <UserIcon /> },
    ],
  },
  {
    label: 'AI tools',
    items: [
      { label: 'AI course creation', href: '#', icon: <SparkleIcon /> },
      { label: 'AI quiz', href: '#', icon: <SparkleIcon /> },
    ],
  },
];

const logo = (
  <span
    aria-hidden="true"
    className="flex size-8 items-center justify-center rounded-control bg-brand text-small font-bold text-on-primary"
  >
    L
  </span>
);

interface Request {
  id: string;
  title: string;
  requestedBy: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}
const rows: Request[] = [
  {
    id: 'r1',
    title: 'Leadership basics',
    requestedBy: 'Priya',
    status: 'Pending',
  },
  {
    id: 'r2',
    title: 'Excel for analysts',
    requestedBy: 'Arun',
    status: 'Approved',
  },
  {
    id: 'r3',
    title: 'Fire safety refresher',
    requestedBy: 'Meena',
    status: 'Rejected',
  },
  {
    id: 'r4',
    title: 'Customer service',
    requestedBy: 'Karthik',
    status: 'Pending',
  },
];
const columns: DataTableColumn<Request>[] = [
  {
    key: 'title',
    header: 'Training',
    cell: (r) => <span className="font-medium">{r.title}</span>,
  },
  { key: 'requestedBy', header: 'Requested by' },
  {
    key: 'status',
    header: 'Status',
    cell: (r) => (
      <Chip size="sm" intent={r.status === 'Approved' ? 'success' : r.status === 'Rejected' ? 'danger' : 'warning'}>
        {r.status}
      </Chip>
    ),
  },
];

const DashboardPage = () => (
  <>
    <PageHeader
      title="Training requests"
      description="Review and approve training that your team asks for."
      breadcrumbs={[{ label: 'Admin', href: '#' }, { label: 'Training requests' }]}
      actions={<Button leftIcon={<PlusIcon />}>New request</Button>}
    />
    <div className="grid gap-[var(--aras-space-md)] sm:grid-cols-3">
      <StatsCard label="Pending" value="4" />
      <StatsCard label="Approved this month" value="12" />
      <StatsCard label="Rejected this month" value="2" />
    </div>
    <DataTable
      caption="Training requests"
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.title}
      filter={{
        label: 'Status',
        key: 'status',
        options: ['Pending', 'Approved', 'Rejected'],
      }}
    />
  </>
);

const meta: Meta<typeof AppShell> = {
  title: 'Patterns/AppShell',
  component: AppShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    brand: 'lms',
    docs: {
      description: {
        component:
          'The frame for every product module: sidebar in the brand shell colour, top bar, and the page. Start the page with a PageHeader. Below lg the sidebar opens from the menu button.',
      },
    },
  },
  args: {
    logo,
    productName: 'LMS',
    nav,
    workspace: 'Learning workspace',
    user: { name: 'Tamil Arasan', email: 'tamil@example.com', role: 'Admin' },
    notificationCount: 3,
    footerNav: [
      { label: 'Help and support', href: '#', icon: <InfoIcon /> },
      { label: 'Settings', href: '#', icon: <UserIcon /> },
    ],
    children: <DashboardPage />,
  },
};
export default meta;
type Story = StoryObj<typeof AppShell>;

export const Default: Story = {};

export const WithSearch: Story = {
  args: {
    topBarActions: (
      <Button variant="tertiary" size="icon-sm" aria-label="Search" className="text-fg">
        <SearchIcon className="size-5" />
      </Button>
    ),
  },
};

/** `topBarStart` holds a search or command-menu trigger; `notificationsPanel` makes the bell open a panel. */
export const WithSearchAndNotifications: Story = {
  args: {
    topBarStart: (
      <button
        type="button"
        className="flex h-9 w-full max-w-sm items-center gap-[var(--aras-space-xs)] rounded-control border border-border bg-surface-sunken px-[var(--aras-space-sm)] text-small text-fg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <SearchIcon aria-hidden="true" className="size-4" />
        Search or jump to…
      </button>
    ),
    notificationsPanel: (
      <div className="flex flex-col gap-[var(--aras-space-2xs)] p-[var(--aras-space-md)]">
        <p className="text-small font-semibold text-fg">Notifications</p>
        <p className="text-small text-fg-secondary">Meena Iyer asked for a training “Project management basics”.</p>
      </div>
    ),
  },
};

export const EmptyPage: Story = {
  args: {
    children: (
      <>
        <PageHeader title="Surveys" description="Collect feedback from learners after each course." />
        <EmptyState
          size="lg"
          title="No surveys yet"
          description="Create a survey and send it to a course or a group of learners."
          primaryAction={{ label: 'Create survey' }}
        />
      </>
    ),
  },
};

export const LongLabels: Story = {
  args: {
    nav: [
      {
        label: 'A very long section label for testing',
        items: [
          {
            label: 'Compliance and mandatory training overview',
            href: '#',
            icon: <FileIcon />,
            current: true,
            badge: 128,
          },
          {
            label: 'Instructor-led training requests',
            href: '#',
            icon: <CalendarIcon />,
          },
        ],
      },
    ],
  },
};

export const BaseBrand: Story = { parameters: { brand: 'base' } };

/** The icon rail. Hover or focus a link to see its name; the dot means the item has a count. */
export const Collapsed: Story = {
  args: { defaultCollapsed: true },
  decorators: [
    (Story) => {
      window.localStorage.removeItem('aras-sidebar-collapsed');
      return <Story />;
    },
  ],
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};

export const TamilText: Story = {
  args: {
    productName: 'கற்றல்',
    nav: [
      {
        items: [
          {
            label: 'முகப்பு',
            href: '#',
            icon: <CheckCircleIcon />,
            current: true,
          },
          { label: 'என் பாடநெறிகள்', href: '#', icon: <PlayIcon /> },
          {
            label: 'பயிற்சி கோரிக்கைகள்',
            href: '#',
            icon: <CalendarIcon />,
            badge: 4,
          },
        ],
      },
    ],
    children: (
      <PageHeader title="பயிற்சி கோரிக்கைகள்" description="உங்கள் குழு கேட்கும் பயிற்சிகளை மதிப்பாய்வு செய்து அங்கீகரிக்கவும்." />
    ),
  },
  decorators: [
    (Story) => (
      <div lang="ta">
        <Story />
      </div>
    ),
  ],
};
