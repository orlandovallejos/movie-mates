/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import {
  Bell,
  Blend,
  CircleUser,
  Heart,
  House,
  List,
  LucideIcon,
  Search,
  Settings,
  Users,
} from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../lib/utils';

/*
 * Only for stories: a still drawing of the app around a screen, from the shell wireframes, to see the screen at
 * the size it really gets. The real sidebar and tab bar are M5 work, so nothing here can be clicked, and
 * screen readers skip it.
 */

export type Size = 'desktop' | 'web' | 'phone';

type Item = { label: string; icon: LucideIcon };

const LIKES: Item = { label: 'Likes', icon: Heart };
const HOME: Item = { label: 'Home', icon: House };
const SIDEBAR: Item[] = [
  { label: 'Search', icon: Search },
  HOME,
  LIKES,
  { label: 'Your lists', icon: List },
  { label: 'Matches', icon: Blend },
  { label: 'Connections', icon: Users },
];
const SIDEBAR_END: Item[] = [
  { label: 'Notifications', icon: Bell },
  { label: 'Settings', icon: Settings },
];
const TABS: Item[] = [
  HOME,
  { label: 'Search', icon: Search },
  LIKES,
  { label: 'Matches', icon: Blend },
  { label: 'Profile', icon: CircleUser },
];

type Props = {
  size: Size;
  current: string;
  message?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * Draws the app around a screen: the sidebar on desktop and web (desktop also has the window's bar), the tab bar
 * on the phone, which is 390 px wide whatever the window.
 *
 * @param props - The `size`, the `current` place in the menu, the `message` over the bottom of the screen, if
 *   any, and the screen as `children`.
 * @returns The frame, as tall as the window; the screen scrolls inside it.
 * @example
 * <ScreenFrame size="phone" current="Likes"><Likes … /></ScreenFrame>
 */
const ScreenFrame = ({ size, current, message, children }: Props) => {
  const isPhone = size === 'phone';

  /**
   * Draws one place of the menu, filled when it's the current one.
   *
   * @param item - Its `label` and `icon`.
   * @returns The icon and the label: side by side in the sidebar, stacked in the tab bar.
   * @example
   * drawItem({ label: 'Home', icon: House });
   */
  const drawItem = ({ label, icon: Icon }: Item) => (
    <div
      key={label}
      className={cn(
        'flex items-center rounded-md',
        isPhone
          ? 'flex-1 flex-col gap-1 py-2 text-xs'
          : 'gap-3 px-3 py-2 text-base',
        label === current ? 'text-sidebar-foreground' : 'text-muted-foreground',
        label === current && !isPhone && 'bg-sidebar-accent'
      )}
    >
      <Icon
        className={cn('size-5', label === current && 'fill-current')}
        aria-hidden="true"
      />
      {label}
    </div>
  );

  return (
    <div
      className={cn(
        'relative flex h-screen flex-col overflow-hidden bg-background',
        isPhone && 'mx-auto w-full max-w-97.5'
      )}
    >
      {size === 'desktop' && (
        <div
          aria-hidden="true"
          className="flex h-8 shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar px-3"
        >
          <span className="size-3 rounded-full bg-window-close" />
          <span className="size-3 rounded-full bg-window-minimize" />
          <span className="size-3 rounded-full bg-window-maximize" />
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        {!isPhone && (
          <div
            aria-hidden="true"
            className="flex w-60 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-3"
          >
            <div className="px-3 py-4 text-lg font-semibold text-sidebar-foreground">
              Movie Mates
            </div>
            {SIDEBAR.map(drawItem)}
            <div className="flex-1" />
            {SIDEBAR_END.map(drawItem)}
          </div>
        )}
        <main className="relative min-w-0 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      {message && (
        <div
          className={cn(
            'pointer-events-none absolute right-0 flex justify-center px-4',
            isPhone ? 'bottom-20 left-0' : 'bottom-6 left-60'
          )}
        >
          {message}
        </div>
      )}
      {isPhone && (
        <div
          aria-hidden="true"
          className="flex shrink-0 border-t border-sidebar-border bg-sidebar px-2"
        >
          {TABS.map(drawItem)}
        </div>
      )}
    </div>
  );
};

ScreenFrame.defaultProps = {
  message: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ScreenFrame;
