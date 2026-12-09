import * as api from '../api/movies';
import { makeStore } from './index';
import { loadMovies, setPage, setWinnerFilter, setYearFilter } from './moviesSlice';

vi.mock('../api/movies');

const movie = {
  id: 1,
  year: 1980,
  title: "Can't Stop the Music",
  studios: ['Associated Film Distribution'],
  producers: ['Allan Carr'],
  winner: true,
};

function pageOf(content: api.Movie[], number = 0, totalPages = 1) {
  return { content, totalPages, totalElements: content.length, number, size: 15 };
}

describe('moviesSlice', () => {
  it('starts on the first page with no filters and 15 items per page', () => {
    expect(makeStore().getState().movies).toEqual({
      items: [],
      totalPages: 0,
      page: 0,
      size: 15,
      year: null,
      winner: null,
      status: 'idle',
      error: null,
    });
  });

  it('changes the page', () => {
    const store = makeStore();

    store.dispatch(setPage(3));

    expect(store.getState().movies.page).toBe(3);
  });

  it('sets the year filter and goes back to the first page', () => {
    const store = makeStore();
    store.dispatch(setPage(3));

    store.dispatch(setYearFilter(1990));

    expect(store.getState().movies.year).toBe(1990);
    expect(store.getState().movies.page).toBe(0);
  });

  it('sets the winner filter and goes back to the first page', () => {
    const store = makeStore();
    store.dispatch(setPage(3));

    store.dispatch(setWinnerFilter(true));

    expect(store.getState().movies.winner).toBe(true);
    expect(store.getState().movies.page).toBe(0);
  });

  it('requests the current page without filters', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(pageOf([movie]));
    const store = makeStore();

    await store.dispatch(loadMovies());

    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 0, size: 15 });
  });

  it('requests with the year filter only', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(pageOf([]));
    const store = makeStore();
    store.dispatch(setYearFilter(1980));

    await store.dispatch(loadMovies());

    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 0, size: 15, year: 1980 });
  });

  it('requests with the winner filter only', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(pageOf([]));
    const store = makeStore();
    store.dispatch(setWinnerFilter(false));

    await store.dispatch(loadMovies());

    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 0, size: 15, winner: false });
  });

  it('requests with year and winner filters combined on the selected page', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(pageOf([]));
    const store = makeStore();
    store.dispatch(setYearFilter(1990));
    store.dispatch(setWinnerFilter(true));
    store.dispatch(setPage(1));

    await store.dispatch(loadMovies());

    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 1, size: 15, year: 1990, winner: true });
  });

  it('is loading while the request is pending', () => {
    vi.mocked(api.fetchMovies).mockReturnValue(new Promise(() => {}));
    const store = makeStore();

    store.dispatch(loadMovies());

    expect(store.getState().movies.status).toBe('loading');
  });

  it('stores the movies and total pages when fulfilled', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(pageOf([movie], 0, 14));
    const store = makeStore();

    await store.dispatch(loadMovies());

    const { movies } = store.getState();
    expect(movies.items).toEqual([movie]);
    expect(movies.totalPages).toBe(14);
    expect(movies.status).toBe('succeeded');
    expect(movies.error).toBeNull();
  });

  it('stores the error and clears the movies when rejected', async () => {
    vi.mocked(api.fetchMovies)
      .mockResolvedValueOnce(pageOf([movie], 0, 14))
      .mockRejectedValueOnce(new Error('Request failed with status 500'));
    const store = makeStore();

    await store.dispatch(loadMovies());
    await store.dispatch(loadMovies());

    const { movies } = store.getState();
    expect(movies.status).toBe('failed');
    expect(movies.error).toBe('Request failed with status 500');
    expect(movies.items).toEqual([]);
    expect(movies.totalPages).toBe(0);
  });

  it('ignores a response from an outdated request', async () => {
    let resolveFirst: (page: api.MoviesPage) => void = () => {};
    const oldMovie = { ...movie, id: 99, title: 'Old result' };
    vi.mocked(api.fetchMovies)
      .mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve)))
      .mockResolvedValueOnce(pageOf([movie]));
    const store = makeStore();

    const firstRequest = store.dispatch(loadMovies());
    await store.dispatch(loadMovies());
    resolveFirst(pageOf([oldMovie]));
    await firstRequest;

    expect(store.getState().movies.items).toEqual([movie]);
  });
});
