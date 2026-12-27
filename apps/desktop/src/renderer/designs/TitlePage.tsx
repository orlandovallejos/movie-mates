/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronDown, ChevronLeft, Play } from 'lucide-react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import HeartToggle, { SaveStatus } from '../common/HeartToggle';
import RatingRing from '../common/RatingRing';

/*
 * Only for stories: the design of the top of a title's page (#132). M5 gives the app's MovieView this look, with the
 * cast, where to watch and more like this below it, and M6 the heart. The list button's menu is #133.
 */

const FACTS = [
  ['Release date', 'May 15, 2024'],
  ['Director', 'Ana Robles'],
  ['Original language', 'English'],
];

type Props = {
  item: MovieItem;
  liked: boolean;
  overview: string;
  status?: SaveStatus;
  onToggle: (liked: boolean) => void;
};

/**
 * The top of a title's page: the backdrop, the poster over its edge, the facts, and the buttons, with Like as the
 * main one. The poster's color tints the page so lightly that the text keeps the theme's own colors.
 *
 * @param props - The title (`item`), its `overview`, whether it's `liked`, the save's `status`, and `onToggle` for the
 *   heart.
 * @returns The page's first screenful.
 * @example
 * <TitlePage item={dune} overview="Paul Atreides…" liked onToggle={setLiked} />
 */
const TitlePage = ({ item, liked, overview, status, onToggle }: Props) => (
  <article
    // The app reads this color from the poster (node-vibrant). Here it's a token close to the drawn poster's.
    style={
      { '--poster-tint': 'var(--color-rating-medium)' } as React.CSSProperties
    }
    // At 15% any poster color leaves the muted text over 4.5:1 and the focus ring over 3:1, in both themes, so nothing
    // has to be checked at runtime. The buttons' borders are `muted-foreground` for that reason: `input` can fall under
    // 3:1 here. Back is on this tint, not on the backdrop, so it's readable with any image.
    className="@container min-h-full bg-linear-to-b from-(--poster-tint)/15 to-transparent"
  >
    <button
      type="button"
      className="m-2 inline-flex cursor-pointer items-center gap-1 rounded-sm px-2 py-2 text-base text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring @2xl:mx-6"
    >
      <ChevronLeft aria-hidden="true" className="size-5" />
      Back
    </button>
    <div
      // The backdrop is the title's own image, known only at runtime, so it's an inline style (#127).
      style={{
        backgroundImage: `url(${imageHelper.getBackdropImage(item.backdropPath)})`,
      }}
      className="h-44 bg-cover bg-center @2xl:mx-page @2xl:h-60 @2xl:rounded-lg"
    />
    <div className="px-4 pb-page @2xl:flex @2xl:gap-6 @2xl:px-14">
      <img
        src={imageHelper.getPosterImage(item.posterPath)}
        alt=""
        className="relative -mt-20 aspect-2/3 w-28 self-start rounded-md shadow-lg @2xl:-mt-28 @2xl:w-48"
      />
      <div className="min-w-0 flex-1 pt-4 text-foreground">
        <h1 className="text-2xl font-semibold">{item.title}</h1>
        <p className="mt-1 text-base">
          Movie · {item.releaseDate.slice(0, 4)} · 1 h 52 min · PG-13
        </p>
        <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
          <RatingRing value={item.voteAverage} />
          5,400 votes · Drama, Adventure
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <HeartToggle
            title={item.title}
            liked={liked}
            status={status}
            onToggle={onToggle}
            variant="button"
            className="w-full @2xl:w-auto"
          />
          {/* Two buttons that look like one (LIST-2): the list you used last, and every list. */}
          <div className="flex flex-1 rounded-sm border border-muted-foreground text-base @2xl:flex-none">
            <button
              type="button"
              className="flex-1 cursor-pointer rounded-sm px-4 py-3 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Add to Watch later
            </button>
            <button
              type="button"
              aria-label="Choose a list"
              className="cursor-pointer rounded-sm border-l border-muted-foreground px-3 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Play trailer"
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-muted-foreground px-4 py-3 text-base outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Play aria-hidden="true" className="size-4" />
            {/* Only the icon on the phone. */}
            <span className="sr-only @2xl:not-sr-only">Trailer</span>
          </button>
        </div>
      </div>
    </div>
    <div className="grid gap-8 px-4 pb-page text-foreground @2xl:grid-cols-3 @2xl:px-page">
      <section className="@2xl:col-span-2">
        <h2 className="mb-3 text-xl font-semibold">About</h2>
        <p className="text-base">{overview}</p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold">Details</h2>
        <dl className="flex flex-col gap-3 text-sm">
          {FACTS.map(([name, value]) => (
            <div key={name}>
              <dt className="text-muted-foreground">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  </article>
);

TitlePage.defaultProps = {
  status: 'idle',
} as Partial<Props>;

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default TitlePage;
