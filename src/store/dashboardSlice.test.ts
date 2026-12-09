import * as api from '../api/movies';
import { makeStore } from './index';
import {
  getTopStudios,
  loadMultipleWinners,
  loadProducerIntervals,
  loadStudios,
  loadWinnersByYear,
} from './dashboardSlice';

vi.mock('../api/movies');

const movie = {
  id: 36,
  year: 1986,
  title: 'Howard the Duck',
  studios: ['Universal Studios'],
  producers: ['Gloria Katz'],
  winner: true,
};

describe('getTopStudios', () => {
  it('returns the three studios with most wins in descending order', () => {
    const studios = [
      { name: 'MGM', winCount: 3 },
      { name: 'Columbia Pictures', winCount: 7 },
      { name: 'Warner Bros.', winCount: 5 },
      { name: 'Paramount Pictures', winCount: 6 },
    ];

    expect(getTopStudios(studios)).toEqual([
      { name: 'Columbia Pictures', winCount: 7 },
      { name: 'Paramount Pictures', winCount: 6 },
      { name: 'Warner Bros.', winCount: 5 },
    ]);
  });

  it('keeps the original order between tied studios', () => {
    const studios = [
      { name: 'Columbia Pictures', winCount: 6 },
      { name: 'Paramount Pictures', winCount: 6 },
      { name: 'Warner Bros.', winCount: 5 },
      { name: 'Universal Studios', winCount: 5 },
    ];

    expect(getTopStudios(studios).map((studio) => studio.name)).toEqual([
      'Columbia Pictures',
      'Paramount Pictures',
      'Warner Bros.',
    ]);
  });

  it('returns all studios when there are fewer than three and does not mutate the input', () => {
    const studios = [
      { name: 'MGM', winCount: 1 },
      { name: 'Hasbro', winCount: 2 },
    ];

    expect(getTopStudios(studios)).toEqual([
      { name: 'Hasbro', winCount: 2 },
      { name: 'MGM', winCount: 1 },
    ]);
    expect(studios[0].name).toBe('MGM');
    expect(getTopStudios([])).toEqual([]);
  });
});

describe('dashboardSlice', () => {
  it('starts with every resource idle and empty', () => {
    const { dashboard } = makeStore().getState();

    expect(dashboard.multipleWinners).toEqual({ data: [], status: 'idle', error: null });
    expect(dashboard.studios).toEqual({ data: [], status: 'idle', error: null });
    expect(dashboard.producerIntervals).toEqual({
      data: { min: [], max: [] },
      status: 'idle',
      error: null,
    });
    expect(dashboard.winnersByYear).toEqual({
      data: [],
      status: 'idle',
      error: null,
      searchedYear: null,
    });
  });

  it('marks a resource as loading while the request is pending', () => {
    vi.mocked(api.fetchYearsWithMultipleWinners).mockReturnValue(new Promise(() => {}));
    const store = makeStore();

    store.dispatch(loadMultipleWinners());

    expect(store.getState().dashboard.multipleWinners.status).toBe('loading');
  });

  it('stores years with multiple winners when fulfilled', async () => {
    vi.mocked(api.fetchYearsWithMultipleWinners).mockResolvedValue([{ year: 1986, winnerCount: 2 }]);
    const store = makeStore();

    await store.dispatch(loadMultipleWinners());

    expect(store.getState().dashboard.multipleWinners).toEqual({
      data: [{ year: 1986, winnerCount: 2 }],
      status: 'succeeded',
      error: null,
    });
  });

  it('stores studios when fulfilled', async () => {
    vi.mocked(api.fetchStudiosWithWinCount).mockResolvedValue([{ name: 'MGM', winCount: 3 }]);
    const store = makeStore();

    await store.dispatch(loadStudios());

    expect(store.getState().dashboard.studios.data).toEqual([{ name: 'MGM', winCount: 3 }]);
    expect(store.getState().dashboard.studios.status).toBe('succeeded');
  });

  it('stores producer intervals when fulfilled', async () => {
    const intervals = {
      min: [{ producer: 'Joel Silver', interval: 1, previousWin: 1990, followingWin: 1991 }],
      max: [{ producer: 'Matthew Vaughn', interval: 13, previousWin: 2002, followingWin: 2015 }],
    };
    vi.mocked(api.fetchProducerIntervals).mockResolvedValue(intervals);
    const store = makeStore();

    await store.dispatch(loadProducerIntervals());

    expect(store.getState().dashboard.producerIntervals.data).toEqual(intervals);
    expect(store.getState().dashboard.producerIntervals.status).toBe('succeeded');
  });

  it('stores the error message when a request is rejected', async () => {
    vi.mocked(api.fetchStudiosWithWinCount).mockRejectedValue(new Error('Request failed with status 500'));
    const store = makeStore();

    await store.dispatch(loadStudios());

    expect(store.getState().dashboard.studios).toEqual({
      data: [],
      status: 'failed',
      error: 'Request failed with status 500',
    });
  });

  it('does not fetch dashboard data again once it has loaded', async () => {
    vi.mocked(api.fetchYearsWithMultipleWinners).mockResolvedValue([]);
    vi.mocked(api.fetchStudiosWithWinCount).mockResolvedValue([]);
    vi.mocked(api.fetchProducerIntervals).mockResolvedValue({ min: [], max: [] });
    const store = makeStore();

    for (let attempt = 0; attempt < 2; attempt++) {
      await store.dispatch(loadMultipleWinners());
      await store.dispatch(loadStudios());
      await store.dispatch(loadProducerIntervals());
    }

    expect(api.fetchYearsWithMultipleWinners).toHaveBeenCalledTimes(1);
    expect(api.fetchStudiosWithWinCount).toHaveBeenCalledTimes(1);
    expect(api.fetchProducerIntervals).toHaveBeenCalledTimes(1);
  });

  it('does not start a second request while the first one is still loading', () => {
    vi.mocked(api.fetchStudiosWithWinCount).mockReturnValue(new Promise(() => {}));
    const store = makeStore();

    store.dispatch(loadStudios());
    store.dispatch(loadStudios());

    expect(api.fetchStudiosWithWinCount).toHaveBeenCalledTimes(1);
  });

  it('retries a dashboard request after a failure', async () => {
    vi.mocked(api.fetchStudiosWithWinCount)
      .mockRejectedValueOnce(new Error('Request failed with status 500'))
      .mockResolvedValueOnce([{ name: 'MGM', winCount: 3 }]);
    const store = makeStore();

    await store.dispatch(loadStudios());
    await store.dispatch(loadStudios());

    expect(store.getState().dashboard.studios.status).toBe('succeeded');
  });

  it('stores winners and the searched year when the search is fulfilled', async () => {
    vi.mocked(api.fetchWinnersByYear).mockResolvedValue([movie]);
    const store = makeStore();

    await store.dispatch(loadWinnersByYear(1986));

    expect(api.fetchWinnersByYear).toHaveBeenCalledWith(1986);
    expect(store.getState().dashboard.winnersByYear).toEqual({
      data: [movie],
      status: 'succeeded',
      error: null,
      searchedYear: 1986,
    });
  });

  it('stores an empty list when the searched year has no winners', async () => {
    vi.mocked(api.fetchWinnersByYear).mockResolvedValue([]);
    const store = makeStore();

    await store.dispatch(loadWinnersByYear(1900));

    expect(store.getState().dashboard.winnersByYear.data).toEqual([]);
    expect(store.getState().dashboard.winnersByYear.searchedYear).toBe(1900);
    expect(store.getState().dashboard.winnersByYear.status).toBe('succeeded');
  });

  it('clears previous winners when a new search fails', async () => {
    vi.mocked(api.fetchWinnersByYear)
      .mockResolvedValueOnce([movie])
      .mockRejectedValueOnce(new Error('Request failed with status 500'));
    const store = makeStore();

    await store.dispatch(loadWinnersByYear(1986));
    await store.dispatch(loadWinnersByYear(1987));

    expect(store.getState().dashboard.winnersByYear).toEqual({
      data: [],
      status: 'failed',
      error: 'Request failed with status 500',
      searchedYear: 1987,
    });
  });
});
