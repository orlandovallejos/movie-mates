/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import AppBar from './index';

const meta = preview.meta({
  component: AppBar,
  parameters: { layout: 'fullscreen' },
  // In the app, the preload script puts `window.electron` on the page. There's no Electron here, so these
  // stand-ins take its place: a click on a window button shows up by name in the Actions panel.
  beforeEach: () => {
    window.electron = {
      ...window.electron,
      ipcRenderer: {
        closeApp: fn().mockName('closeApp'),
        fullScreenApp: fn().mockName('fullScreenApp'),
        maximizeApp: fn().mockName('maximizeApp'),
        minimizeApp: fn().mockName('minimizeApp'),
      },
    };
  },
  decorators: [
    // The bar is fixed over the page, so it needs a page under it, tall enough to scroll.
    (Story) => (
      <>
        <Story />
        <div className="h-screen bg-linear-to-r from-card to-poster-fallback" />
        <div className="h-screen bg-primary" />
      </>
    ),
  ],
});

/** At the top of the page: only the window buttons. Hover them to see their symbols. */
export const Default = meta.story();

/** Reaching a button with the keyboard shows every symbol, and a ring around the focused one. */
export const Focused = meta.story({
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Close' }).focus();
  },
});

/** Scrolled past 100 px: the bar blurs what passes under it. */
export const Scrolled = meta.story({
  play: async ({ canvasElement }) => {
    // `play` can start just before React has attached the bar's scroll listener, and the bar would miss it.
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
    window.scrollTo(0, 300);
    // The bar reacts 100 ms after the scrolling stops, so the story isn't ready until then.
    await waitFor(() =>
      expect(canvasElement.firstElementChild).toHaveClass('backdrop-blur-xs')
    );
  },
});
