import * as React from 'react';
import {
  Avatar,
  BellIcon,
  Button,
  ChevronDownIcon,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  MenuIcon,
  PanelLeftIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  Tooltip,
  TooltipProvider,
  cn,
} from '@tamilarasan/aras-ui';

/**
 * AppShell pattern
 *
 * The SaaS frame every product module sits in, so all modules look like one product:
 * - Sidebar (left): brand mark and product name, grouped navigation and optional footer links.
 *   On large screens it collapses to an icon rail; the choice is remembered in localStorage.
 * - Top bar: page-level controls (search, help), notifications and the account menu (right).
 * - Main: the page. Start it with a PageHeader. Content is capped at a readable width.
 *
 * Colours come from the brand's `color.shell.*` tokens (plain and light by default), so a
 * brand can change the sidebar without touching this code.
 *
 * Below `lg` the sidebar moves into a Sheet opened by the "Open navigation" button.
 *
 * Accessibility: a "Skip to main content" link comes first; the sidebar is <nav aria-label="Main">;
 * the current page has aria-current="page" and is shown by background, text colour and weight;
 * badges are read with their item ("Training requests, 7"); the notification count is read as words.
 * The collapse button has aria-expanded and aria-controls. When collapsed, each link keeps its
 * text for screen readers and shows it in a tooltip on hover and focus.
 */
export interface AppShellNavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  /** Marks the page the user is on. */
  current?: boolean;
  /** Small count after the label, e.g. pending approvals. Hidden when 0. */
  badge?: number;
}

export interface AppShellNavGroup {
  /** Optional section label, e.g. "Learning" or "Admin". */
  label?: string;
  items: AppShellNavItem[];
}

export interface AppShellProps {
  /** Brand mark (icon or small logo), shown next to the product name. */
  logo: React.ReactNode;
  /** Product name, shown next to the logo and in the top bar on small screens. */
  productName: string;
  /** Optional line under the product name, e.g. the workspace or organisation. */
  workspace?: string;
  nav: AppShellNavGroup[];
  user: { name: string; email?: string; role?: string; src?: string };
  /** Items for the account menu. Default: Profile, Settings, Sign out. */
  accountItems?: { label: string; onSelect?: () => void; intent?: 'default' | 'danger' }[];
  notificationCount?: number;
  onNotificationsClick?: () => void;
  /** Controls on the right of the top bar, before notifications (e.g. help). */
  topBarActions?: React.ReactNode;
  /** Left side of the top bar on large screens, e.g. a search or command-menu button. */
  topBarStart?: React.ReactNode;
  /** Content of the notifications panel. When set, the bell opens it in a popover. */
  notificationsPanel?: React.ReactNode;
  /** Links at the bottom of the sidebar, e.g. Help and Settings. */
  footerNav?: AppShellNavItem[];
  /** Small text under the footer links, e.g. a version or "Sample data". Hidden when collapsed. */
  sidebarNote?: React.ReactNode;
  /** Show the collapse button on large screens. Default true. */
  collapsible?: boolean;
  /** Start collapsed when nothing is stored yet. Default false. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-focus';
const STORAGE_KEY = 'aras-sidebar-collapsed';
const SIDEBAR_ID = 'aras-sidebar';
const TOGGLE_ID = 'aras-sidebar-toggle';

function NavLink({ item, collapsed, onNavigate }: { item: AppShellNavItem; collapsed?: boolean; onNavigate?: () => void }) {
  const showBadge = item.badge !== undefined && item.badge > 0;
  const link = (
    <a
      href={item.href}
      onClick={onNavigate}
      aria-current={item.current ? 'page' : undefined}
      className={cn(
        'group relative flex h-9 items-center gap-[var(--aras-space-sm)] rounded-control text-small',
        collapsed ? 'justify-center px-0' : 'px-[var(--aras-space-sm)]',
        focusRing,
        item.current
          ? 'bg-shell-active font-semibold text-on-shell-active'
          : 'font-medium text-on-shell-muted hover:bg-shell-hover hover:text-on-shell',
      )}
    >
      {item.icon && (
        <span
          aria-hidden="true"
          className={cn(
            'flex size-4 shrink-0 items-center justify-center [&>svg]:size-4',
            item.current ? 'text-on-shell-active' : 'text-on-shell-muted group-hover:text-on-shell',
          )}
        >
          {item.icon}
        </span>
      )}
      <span className={collapsed ? 'sr-only' : 'min-w-0 flex-1 truncate'}>{item.label}</span>
      {showBadge &&
        (collapsed ? (
          <span className="absolute right-1.5 top-1.5 size-2 rounded-pill bg-brand ring-2 ring-shell">
            <span className="sr-only">, {item.badge}</span>
          </span>
        ) : (
          <span
            className={cn(
              'min-w-5 rounded-pill px-1.5 text-center text-caption font-semibold tabular-nums',
              item.current ? 'bg-shell text-on-shell-active' : 'bg-shell-hover text-on-shell-muted',
            )}
          >
            <span className="sr-only">, </span>
            {item.badge}
          </span>
        ))}
    </a>
  );
  if (!collapsed) return link;
  return (
    <Tooltip content={showBadge ? `${item.label} (${item.badge})` : item.label} side="right">
      {link}
    </Tooltip>
  );
}

function AccountMenu({ user, accountItems }: Pick<AppShellProps, 'user' | 'accountItems'>) {
  return (
    // Non-modal: the page stays readable behind a small header menu; Esc and outside click still close it.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={cn(
          'group flex items-center gap-[var(--aras-space-sm)] rounded-control p-1 text-left hover:bg-shell-hover sm:pr-[var(--aras-space-xs)]',
          focusRing,
        )}
      >
        <span aria-hidden="true" className="flex">
          <Avatar name={user.name} src={user.src} size="sm" />
        </span>
        <span className="hidden min-w-0 max-w-48 flex-col sm:flex">
          <span className="truncate text-small font-semibold text-on-shell">{user.name}</span>
          {(user.role || user.email) && (
            <span className="truncate text-caption text-on-shell-muted">{user.role ?? user.email}</span>
          )}
        </span>
        <span className="sr-only sm:hidden">{user.name}, </span>
        <span className="sr-only">account menu</span>
        <ChevronDownIcon
          aria-hidden="true"
          className="hidden size-4 shrink-0 text-on-shell-muted transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none sm:block"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" className="min-w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate text-fg">{user.name}</span>
          {user.email && <span className="truncate font-normal text-fg-secondary">{user.email}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {(accountItems ?? [{ label: 'Profile' }, { label: 'Settings' }, { label: 'Sign out' }]).map((item) => (
          <DropdownMenuItem key={item.label} onSelect={item.onSelect} intent={item.intent}>
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CollapseButton({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  return (
    <Tooltip content={label} side="right">
      <Button
        variant="tertiary"
        size="icon-sm"
        id={TOGGLE_ID}
        aria-label={label}
        aria-expanded={!collapsed}
        aria-controls={SIDEBAR_ID}
        onClick={onToggle}
        className="shrink-0 text-on-shell-muted hover:bg-shell-hover hover:text-on-shell focus-visible:outline-shell-focus"
      >
        <PanelLeftIcon className="size-4" />
      </Button>
    </Tooltip>
  );
}

function Sidebar({
  logo,
  productName,
  workspace,
  nav,
  footerNav,
  sidebarNote,
  collapsed = false,
  onToggle,
  onNavigate,
}: Pick<AppShellProps, 'logo' | 'productName' | 'workspace' | 'nav' | 'footerNav' | 'sidebarNote'> & {
  collapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-shell text-on-shell">
      <div
        className={cn(
          'flex h-14 shrink-0 items-center gap-[var(--aras-space-sm)] border-b border-shell-border',
          collapsed ? 'justify-center px-0' : 'px-[var(--aras-space-md)]',
        )}
      >
        <span className="flex shrink-0">{logo}</span>
        {!collapsed && (
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-small font-semibold text-on-shell">{productName}</span>
            {workspace && <span className="truncate text-caption text-on-shell-muted">{workspace}</span>}
          </span>
        )}
        {collapsed && <span className="sr-only">{productName}</span>}
        {onToggle && !collapsed && <CollapseButton collapsed={false} onToggle={onToggle} />}
      </div>

      <nav
        aria-label="Main"
        className={cn(
          'flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden p-[var(--aras-space-sm)] pt-[var(--aras-space-md)]',
          collapsed ? 'gap-[var(--aras-space-sm)]' : 'gap-[var(--aras-space-lg)]',
        )}
      >
        {onToggle && collapsed && (
          <div className="flex justify-center">
            <CollapseButton collapsed onToggle={onToggle} />
          </div>
        )}
        {nav.map((group, gi) => (
          <div key={group.label ?? gi} className="flex flex-col gap-0.5">
            {group.label &&
              (collapsed ? (
                gi > 0 && (
                  <hr aria-hidden="true" className="mx-[var(--aras-space-xs)] mb-[var(--aras-space-sm)] border-shell-border" />
                )
              ) : (
                <p className="px-[var(--aras-space-sm)] pb-[var(--aras-space-2xs)] text-caption font-medium text-on-shell-muted">
                  {group.label}
                </p>
              ))}
            <ul aria-label={collapsed ? group.label : undefined} className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.href + item.label}>
                  <NavLink item={item} collapsed={collapsed} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {((footerNav && footerNav.length > 0) || (sidebarNote && !collapsed)) && (
        <div className="flex shrink-0 flex-col gap-[var(--aras-space-xs)] border-t border-shell-border p-[var(--aras-space-sm)]">
          {footerNav && footerNav.length > 0 && (
            <ul aria-label="More" className="flex flex-col gap-0.5">
              {footerNav.map((item) => (
                <li key={item.href + item.label}>
                  <NavLink item={item} collapsed={collapsed} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          )}
          {sidebarNote && !collapsed && (
            <p className="px-[var(--aras-space-sm)] py-[var(--aras-space-2xs)] text-caption text-on-shell-muted">{sidebarNote}</p>
          )}
        </div>
      )}
    </div>
  );
}

function useCollapsed(defaultCollapsed: boolean, onChange?: (c: boolean) => void) {
  const [collapsed, setCollapsed] = React.useState(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored === null ? defaultCollapsed : stored === 'true';
    } catch {
      return defaultCollapsed;
    }
  });
  const toggle = React.useCallback(() => {
    setCollapsed((c) => {
      const next = !c;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Storage can be blocked; the toggle still works for this visit.
      }
      onChange?.(next);
      return next;
    });
    // The button moves between the header and the rail, so keep focus on it.
    requestAnimationFrame(() => document.getElementById(TOGGLE_ID)?.focus());
  }, [onChange]);
  return [collapsed, toggle] as const;
}

export function AppShell({
  logo,
  productName,
  workspace,
  nav,
  user,
  accountItems,
  notificationCount = 0,
  onNotificationsClick,
  topBarActions,
  topBarStart,
  notificationsPanel,
  footerNav,
  sidebarNote,
  collapsible = true,
  defaultCollapsed = false,
  onCollapsedChange,
  children,
  className,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [stored, toggle] = useCollapsed(defaultCollapsed, onCollapsedChange);
  const collapsed = collapsible && stored;
  const sidebarProps = { logo, productName, workspace, nav, footerNav, sidebarNote };
  const bellButton = (
    <Button
      variant="tertiary"
      size="icon-sm"
      onClick={onNotificationsClick}
      aria-label={notificationCount > 0 ? `Notifications, ${notificationCount} unread` : 'Notifications'}
      className="relative text-fg-secondary hover:text-fg"
    >
      <BellIcon className="size-5" />
      {notificationCount > 0 && (
        <span className="absolute right-1.5 top-1.5 size-2 rounded-pill bg-danger ring-2 ring-surface" aria-hidden="true" />
      )}
    </Button>
  );

  return (
    <TooltipProvider>
      <div className={cn('flex min-h-screen w-full bg-canvas text-fg', className)}>
        <a
          href="#aras-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-[var(--aras-space-md)] focus:top-[var(--aras-space-md)] focus:z-[var(--aras-layer-modal)] focus:rounded-control focus:bg-surface focus:px-[var(--aras-space-md)] focus:py-[var(--aras-space-xs)] focus:text-fg focus:shadow-dropdown focus:outline-2 focus:outline-focus"
        >
          Skip to main content
        </a>

        {/* Desktop sidebar */}
        <aside
          id={SIDEBAR_ID}
          className={cn(
            'hidden shrink-0 border-r border-shell-border bg-shell transition-[width] duration-[var(--aras-motion-duration-fast)] ease-standard motion-reduce:transition-none lg:block',
            collapsed ? 'w-16' : 'w-64',
          )}
        >
          <div className="sticky top-0 h-screen">
            <Sidebar {...sidebarProps} collapsed={collapsed} onToggle={collapsible ? toggle : undefined} />
          </div>
        </aside>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          {/* Mobile sidebar: always expanded */}
          <SheetContent
            side="left"
            aria-describedby={undefined}
            className="max-w-72 border-shell-border bg-shell p-0 lg:hidden [&>button]:top-3 [&>button]:text-on-shell-muted [&>button:hover]:bg-shell-hover [&>button:hover]:text-on-shell [&>button]:focus-visible:outline-shell-focus"
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <Sidebar {...sidebarProps} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-[var(--aras-layer-sticky)] flex h-14 items-center gap-[var(--aras-space-sm)] border-b border-shell-border bg-shell px-[var(--aras-space-md)] lg:px-[var(--aras-space-lg)]">
              <SheetTrigger asChild>
                <Button variant="tertiary" size="icon-sm" aria-label="Open navigation" className="text-fg lg:hidden">
                  <MenuIcon className="size-5" />
                </Button>
              </SheetTrigger>
              <span className="flex min-w-0 items-center gap-[var(--aras-space-xs)] lg:hidden">
                <span className="flex shrink-0">{logo}</span>
                <span className="truncate text-small font-semibold text-fg">{productName}</span>
              </span>
              {topBarStart && <div className="hidden min-w-0 flex-1 lg:flex">{topBarStart}</div>}
              <div className="ml-auto flex items-center gap-[var(--aras-space-xs)]">
                {topBarActions}
                {notificationsPanel ? (
                  <Popover>
                    <PopoverTrigger asChild>{bellButton}</PopoverTrigger>
                    <PopoverContent wide align="end" arrow={false} className="p-0">
                      {notificationsPanel}
                    </PopoverContent>
                  </Popover>
                ) : (
                  bellButton
                )}
                <span
                  aria-hidden="true"
                  className="mx-[var(--aras-space-2xs)] hidden h-6 border-l border-shell-border sm:block"
                />
                <AccountMenu user={user} accountItems={accountItems} />
              </div>
            </header>

            <main id="aras-main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col">
              <div className="mx-auto flex w-full max-w-7xl flex-col gap-[var(--aras-space-lg)] p-[var(--aras-space-md)] sm:p-[var(--aras-space-lg)] lg:px-[var(--aras-space-xl)] lg:py-[var(--aras-space-xl)]">
                {children}
              </div>
            </main>
          </div>
        </Sheet>
      </div>
    </TooltipProvider>
  );
}
