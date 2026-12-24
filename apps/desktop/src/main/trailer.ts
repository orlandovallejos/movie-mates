/**
 * What the trailer player needs from the main process. Pure, so it can be unit tested without Electron.
 */

/** The requests that load the trailer player's page: the address MovieView gives its iframe. */
export const PLAYER_URLS = ['https://www.youtube-nocookie.com/embed/*'];

/** The page YouTube is told the player is on: the app's own page on GitHub. */
export const APP_PAGE = 'https://github.com/orlandovallejos/movie-mates';

/**
 * Adds the `Referer` header, which tells a site what page a request comes from, when there is none.
 * The packaged app's page is a local file, and a browser sends no `Referer` from a file. YouTube then
 * refuses to play the video, with "Error 153" (#235). A `Referer` that is already there stays: the dev
 * server's, or the one of the player's own requests.
 *
 * @param headers - The headers of a request that is about to be sent.
 * @returns The headers to send instead. The ones received aren't changed.
 * @example
 * withReferer({ Accept: 'text/html' });
 * // → { Accept: 'text/html', Referer: 'https://github.com/orlandovallejos/movie-mates' }
 * withReferer({ Referer: 'http://localhost:1212/' }); // → { Referer: 'http://localhost:1212/' }
 */
export const withReferer = (
  headers: Record<string, string>
): Record<string, string> => {
  const hasReferer = Object.keys(headers).some(
    (name) => name.toLowerCase() === 'referer'
  );
  return hasReferer ? headers : { ...headers, Referer: APP_PAGE };
};
