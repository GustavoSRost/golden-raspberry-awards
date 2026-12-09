import {
  API_URL,
  fetchMovies,
  fetchProducerIntervals,
  fetchStudiosWithWinCount,
  fetchWinnersByYear,
  fetchYearsWithMultipleWinners,
} from './movies';

function mockFetchResponse(body: unknown, status = 200) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

const movie = {
  id: 1,
  year: 1980,
  title: "Can't Stop the Music",
  studios: ['Associated Film Distribution'],
  producers: ['Allan Carr'],
  winner: true,
};

describe('movies api', () => {
  it('fetches years with multiple winners and unwraps the list', async () => {
    const fetchSpy = mockFetchResponse({ years: [{ year: 1986, winnerCount: 2 }] });

    await expect(fetchYearsWithMultipleWinners()).resolves.toEqual([
      { year: 1986, winnerCount: 2 },
    ]);
    expect(fetchSpy).toHaveBeenCalledWith(`${API_URL}/yearsWithMultipleWinners`);
  });

  it('fetches studios with win count and unwraps the list', async () => {
    const fetchSpy = mockFetchResponse({ studios: [{ name: 'MGM', winCount: 3 }] });

    await expect(fetchStudiosWithWinCount()).resolves.toEqual([{ name: 'MGM', winCount: 3 }]);
    expect(fetchSpy).toHaveBeenCalledWith(`${API_URL}/studiosWithWinCount`);
  });

  it('fetches max and min producer intervals', async () => {
    const intervals = {
      min: [{ producer: 'Joel Silver', interval: 1, previousWin: 1990, followingWin: 1991 }],
      max: [{ producer: 'Matthew Vaughn', interval: 13, previousWin: 2002, followingWin: 2015 }],
    };
    const fetchSpy = mockFetchResponse(intervals);

    await expect(fetchProducerIntervals()).resolves.toEqual(intervals);
    expect(fetchSpy).toHaveBeenCalledWith(`${API_URL}/maxMinWinIntervalForProducers`);
  });

  it('fetches winners by year', async () => {
    const fetchSpy = mockFetchResponse([movie]);

    await expect(fetchWinnersByYear(1980)).resolves.toEqual([movie]);
    expect(fetchSpy).toHaveBeenCalledWith(`${API_URL}/winnersByYear?year=1980`);
  });

  it('fetches a page of movies with only page and size when there are no filters', async () => {
    const page = { content: [movie], totalPages: 1, totalElements: 1, number: 0, size: 15 };
    const fetchSpy = mockFetchResponse(page);

    await expect(fetchMovies({ page: 0, size: 15 })).resolves.toEqual(page);
    expect(fetchSpy).toHaveBeenCalledWith(`${API_URL}?page=0&size=15`);
  });

  it('adds year and winner filters to the movies query', async () => {
    const fetchSpy = mockFetchResponse({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 15 });

    await fetchMovies({ page: 2, size: 15, year: 1990, winner: false });

    expect(fetchSpy).toHaveBeenCalledWith(`${API_URL}?page=2&size=15&year=1990&winner=false`);
  });

  it('throws an error with the status when the response is not ok', async () => {
    mockFetchResponse({ title: 'Bad Request' }, 400);

    await expect(fetchWinnersByYear(1980)).rejects.toThrow('Request failed with status 400');
  });
});
