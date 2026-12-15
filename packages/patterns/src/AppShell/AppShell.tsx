import * as React from 'react';
import {
  Avatar,
  BellIcon,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTextTrigger,
  MenuIcon,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  cn,
} from '@tamilarasan/aras-ui';

/**
 * AppShell pattern
 *
 * The frame every product module sits in, so all modules look like one product:
 * a sidebar in the brand's shell colour (navy for `lms`), a top bar on the surface colour,
 * and the page in <main>. Put a PageHeader first inside `children`.
 *
 * - Desktop (lg and up): the sidebar is always visible.
 * - Below lg: the sidebar moves into a Sheet opened by the "Open navigation" button.
 *
 * Accessibility: a "Skip to main content" link comes first; the sidebar is <nav aria-label="Main">;
 * the current page has aria-current="page" (shown with a bar and a background, not colour alone);
 * focus rings on the shell use the shell text colour so they stay visible on navy;
 * the notification count is read as words.
 */
export interface AppShellNavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  /** Marks the page the user is on. */
  current?: boolean;
  /** Small count after the label, e.g. pending approvals. */
  badge?: number;
}

export interface AppShellNavGroup {
  /** Optional section label, e.g. "Learning" or "Admin". */
  label?: string;
  items: AppShellNavItem[];
}

export interface AppShellProps {
  /** Logo shown at the top of the sidebar. Use the light version: it sits on the shell colour. */
  logo: React.ReactNode;
  /** Product or module name, shown in the top bar on small screens. */
  productName: string;
  nav: AppShellNavGroup[];
  user: { name: string; role?: string; src?: string };
  /** Items for the account menu. Default: Profile, Settings, Sign out. */
  accountItems?: {
    label: string;
    onSelect?: () => void;
    intent?: 'default' | 'danger';
  }[];
  notificationCount?: number;
  onNotificationsClick?: () => void;
  /** Extra controls in the top bar, before notifications (e.g. search, language switch). */
  topBarActions?: React.ReactNode;
  /** Pinned to the bottom of the sidebar, e.g. Help or a version label. */
  sidebarFooter?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const itemClass =
  'flex min-h-10 items-center gap-[var(--aras-space-sm)] rounded-control border-l-4 px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-small font-medium ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-shell';

function SidebarNav({ nav, onNavigate }: { nav: AppShellNavGroup[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-[var(--aras-space-lg)]">
      {nav.map((group, gi) => (
        <div key={group.label ?? gi} className="flex flex-col gap-[var(--aras-space-2xs)]">
          {group.label && (
            <p className="px-[var(--aras-space-sm)] pb-[var(--aras-space-2xs)] text-caption font-semibold uppercase tracking-wide text-on-shell-muted">
              {group.label}
            </p>
          )}
          <ul className="flex flex-col gap-[var(--aras-space-2xs)]">
            {group.items.map((item) => (
              <li key={item.href + item.label}>
                <a
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={item.current ? 'page' : undefined}
                  className={cn(
                    itemClass,
                    item.current
                      ? 'border-on-shell bg-shell-active text-on-shell'
                      : 'border-transparent text-on-shell-muted hover:bg-shell-hover hover:text-on-shell',
                  )}
                >
                  {item.icon && (
                    <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center">
                      {item.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-pill bg-shell-active px-[var(--aras-space-xs)] text-caption font-semibold text-on-shell">
                      {item.badge}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarContent({
  logo,
  nav,
  sidebarFooter,
  onNavigate,
}: Pick<AppShellProps, 'logo' | 'nav' | 'sidebarFooter'> & {
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-[var(--aras-space-lg)] bg-shell p-[var(--aras-space-md)] text-on-shell">
      <div className="flex h-10 shrink-0 items-center px-[var(--aras-space-sm)]">{logo}</div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav nav={nav} onNavigate={onNavigate} />
      </div>
      {sidebarFooter && <div className="shrink-0 px-[var(--aras-space-sm)] text-small text-on-shell-muted">{sidebarFooter}</div>}
    </div>
  );
}

export function AppShell({
  logo,
  productName,
  nav,
  user,
  accountItems,
  notificationCount = 0,
  onNotificationsClick,
  topBarActions,
  sidebarFooter,
  children,
  className,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <div className={cn('flex min-h-screen w-full bg-canvas text-fg', className)}>
      <a
        href="#aras-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[var(--aras-space-md)] focus:top-[var(--aras-space-md)] focus:z-[var(--aras-layer-modal)] focus:rounded-control focus:bg-surface focus:px-[var(--aras-space-md)] focus:py-[var(--aras-space-xs)] focus:text-fg focus:shadow-dropdown focus:outline-2 focus:outline-focus"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        <SidebarContent logo={logo} nav={nav} sidebarFooter={sidebarFooter} />
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        {/* Mobile sidebar */}
        <SheetContent side="left" aria-describedby={undefined} className="max-w-72 border-shell bg-shell p-0 lg:hidden [&>button]:text-on-shell [&>button:hover]:bg-shell-hover [&>button:hover]:text-on-shell [&>button]:focus-visible:outline-on-shell">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent logo={logo} nav={nav} sidebarFooter={sidebarFooter} onNavigate={() => setMenuOpen(false)} />
        </SheetContent>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-[var(--aras-layer-sticky)] flex h-14 items-center gap-[var(--aras-space-sm)] border-b border-border bg-surface px-[var(--aras-space-md)]">
            <SheetTrigger asChild>
              <Button variant="tertiary" size="icon-sm" aria-label="Open navigation" className="text-fg lg:hidden">
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <p className="min-w-0 flex-1 truncate text-body font-semibold text-fg lg:hidden">{productName}</p>
            <div className="ml-auto flex items-center gap-[var(--aras-space-xs)]">
              {topBarActions}
              <Button
                variant="tertiary"
                size="icon-sm"
                onClick={onNotificationsClick}
                aria-label={notificationCount > 0 ? `Notifications, ${notificationCount} unread` : 'Notifications'}
                className="relative text-fg"
              >
                <BellIcon className="size-5" />
                {notificationCount > 0 && (
                  <span className="absolute right-1 top-1 size-2 rounded-pill bg-danger ring-2 ring-surface" aria-hidden="true" />
                )}
              </Button>
              <DropdownMenu>
                <DropdownMenuTextTrigger className="gap-[var(--aras-space-xs)]">
                  <span aria-hidden="true" className="flex">
                    <Avatar name={user.name} src={user.src} size="xs" />
                  </span>
                  <span className="hidden flex-col items-start text-left sm:flex">
                    <span className="text-small font-medium text-fg">{user.name}</span>
                    {user.role && <span className="text-caption text-fg-secondary">{user.role}</span>}
                  </span>
                  <span className="sr-only sm:hidden">Account menu for {user.name}</span>
                </DropdownMenuTextTrigger>
                <DropdownMenuContent align="end">
                  {(accountItems ?? [{ label: 'Profile' }, { label: 'Settings' }, { label: 'Sign out' }]).map((item) => (
                    <DropdownMenuItem key={item.label} onSelect={item.onSelect} intent={item.intent}>
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main
            id="aras-main"
            tabIndex={-1}
            className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-lg)] p-[var(--aras-space-lg)]"
          >
            {children}
          </main>
        </div>
      </Sheet>
    </div>
  );
}
