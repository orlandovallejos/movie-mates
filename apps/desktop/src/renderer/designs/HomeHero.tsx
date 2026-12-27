/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Bell, Pause, Play } from 'lucide-react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../lib/utils';
import HeartToggle from '../common/HeartToggle';

/*
 * Only for stories: the design of Home's hero (#132). M5 gives the app's Hero this look and the rotation, and M6
 * the heart. The layout follows the width it gets (`@container`), as the Likes screen does.
 *
 * The focus ring is white here, not `ring`: over the dark layer, the light theme's blue can fall to 1:1, and white
 * stays over 5:1 on any image (A11Y-4).
 */

type Props = {
  item: MovieItem;
  liked: boolean;
  overview: string;
  onToggle: (liked: boolean) => void;
};

/**
 * The featured title at the top of Home: Like is the one blue button, and Trailer and More info are quieter. The
 * text sits on a dark layer that keeps it readable over any image (A11Y-3).
 *
 * @param props - The title (`item`), its `overview` (hidden on the phone, so the first posters show), whether it's
 *   `liked`, and `onToggle` for the heart.
 * @returns The hero, edge to edge.
 * @example
 * <HomeHero item={dune} overview="Paul Atreides…" liked={false} onToggle={setLiked} />
 */
const HomeHero = ({ item, liked, overview, onToggle }: Props) => (
  <section
    aria-label="Featured"
    // The backdrop is the title's own image, known only at runtime, so it's an inline style (#127).
    style={{
      backgroundImage: `url(${imageHelper.getBackdropImage(item.backdropPath)})`,
    }}
    className="@container relative bg-cover bg-center text-overlay-foreground"
  >
    {/* On the phone there's no sidebar and no title bar: the logo and the bell are here. */}
    <div className="flex items-center justify-between bg-linear-to-b from-overlay to-transparent p-4 pb-12 @2xl:hidden">
      <span className="text-lg font-semibold">Movie Mates</span>
      <Bell aria-hidden="true" className="size-6" />
    </div>
    <div className="h-10 @2xl:h-48" />
    {/* The dark layer: it fades in above the text, and is whole behind it. */}
    <div className="h-16 bg-linear-to-t from-overlay to-transparent" />
    <div className="bg-overlay px-4 pb-4 @2xl:px-page @2xl:pb-page">
      <h2 className="text-2xl font-semibold @2xl:text-3xl">{item.title}</h2>
      <p className="mt-1 text-sm">Movie · {item.releaseDate.slice(0, 4)}</p>
      <p className="mt-3 hidden max-w-2xl text-base @2xl:line-clamp-2">
        {overview}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3 @2xl:mt-6">
        <HeartToggle
          title={item.title}
          liked={liked}
          onToggle={onToggle}
          variant="button"
          className="px-5 focus-visible:outline-overlay-foreground @2xl:px-8"
        />
        <button
          type="button"
          aria-label="Play trailer"
          className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-current px-4 py-3 text-base outline-offset-2 focus-visible:outline-2 focus-visible:outline-overlay-foreground"
        >
          <Play aria-hidden="true" className="size-4" />
          Trailer
        </button>
        <button
          type="button"
          className="cursor-pointer rounded-sm px-2 py-3 text-base outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-overlay-foreground"
        >
          More info
        </button>
        {/* Which of the five titles this is, and the button that stops them from changing (WCAG 2.2.2). */}
        <div className="ml-auto flex items-center gap-3">
          <div aria-hidden="true" className="flex gap-2">
            {[0, 1, 2, 3, 4].map((dot) => (
              <span
                key={dot}
                className={cn(
                  'size-2 rounded-full border border-current',
                  dot === 0 && 'bg-current'
                )}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Pause"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-current outline-offset-2 focus-visible:outline-2 focus-visible:outline-overlay-foreground"
          >
            <Pause aria-hidden="true" className="size-4 fill-current" />
          </button>
        </div>
      </div>
    </div>
  </section>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default HomeHero;
