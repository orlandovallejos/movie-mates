/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import _get from 'lodash/get';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Types
import { MovieViewItem, dateHelper, mathHelper } from '@movie-mates/core';

type Props = {
  movie: MovieViewItem;
};

/**
 * One fact in the info card: its name over its value.
 *
 * @param props - The fact's `name` and its `value`.
 * @returns A `<dt>` and a `<dd>`, for inside a `<dl>`.
 * @example
 * <Fact name="Status" value="Released" />
 */
const Fact = ({ name, value }: { name: string; value: React.ReactNode }) => (
  <div className="mb-3 last:mb-0">
    <dt className="font-semibold">{name}</dt>
    <dd>{value}</dd>
  </div>
);

/**
 * Below a title's header: the info card with its status, original language, budget and revenue, in a
 * column on the right.
 *
 * @param props - The `movie` (or show).
 * @returns The info card as a description list (`<dl>`).
 * @example
 * <Content movie={movie} />
 */
const Content = (props: Props) => {
  const { movie } = props;

  return (
    <div className="flex justify-end bg-background">
      {/* 244 px wide, padding included (Preflight makes every box `border-box`). */}
      <div className="w-61 px-3 py-6 text-sm text-foreground">
        <dl className="rounded-sm bg-card p-3">
          <Fact name="Status" value={_get(movie, 'status')} />
          <Fact
            name="Original language"
            value={dateHelper.getLanguageFromLocale(
              _get(movie, 'original_language')
            )}
          />
          <Fact
            name="Budget"
            value={mathHelper.convertBigNumberToReadable(
              _get(movie, 'budget', 0)
            )}
          />
          <Fact
            name="Revenue"
            value={mathHelper.convertBigNumberToReadable(
              _get(movie, 'revenue', 0)
            )}
          />
        </dl>
      </div>
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Content;
