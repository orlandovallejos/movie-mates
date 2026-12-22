/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import GoBackButton from './index';

const meta = preview.meta({
  component: GoBackButton,
  parameters: { layout: 'fullscreen' },
  decorators: [
    // The button asks the router to go back, so it needs one around it. The dark box stands for the
    // backdrop image it sits on in MovieView: the arrow is white in both themes.
    (Story) => (
      <MemoryRouter>
        <div className="relative h-77 bg-linear-to-r from-overlay to-poster-fallback">
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
});

/** The arrow over the top-left of a backdrop. */
export const Default = meta.story();
