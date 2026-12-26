import { APP_PAGE, PLAYER_URLS, withReferer } from './trailer';

describe('PLAYER_URLS', () => {
  it("covers only the player's page, on the host the CSP allows for frames", () => {
    expect(PLAYER_URLS).toEqual(['https://www.youtube-nocookie.com/embed/*']);
  });
});

describe('withReferer', () => {
  it('adds the app page when the request has no Referer', () => {
    const headers = { Accept: 'text/html' };
    expect(withReferer(headers)).toEqual({
      Accept: 'text/html',
      Referer: APP_PAGE,
    });
    expect(headers).toEqual({ Accept: 'text/html' });
  });

  it.each(['Referer', 'referer'])(
    'keeps a %s that is already there',
    (name) => {
      const headers = { [name]: 'http://localhost:1212/' };
      expect(withReferer(headers)).toEqual(headers);
    }
  );
});
