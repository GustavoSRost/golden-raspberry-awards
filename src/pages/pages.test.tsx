import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../api/movies';
import { renderWithStore } from '../testUtils';
import Dashboard from './Dashboard';
import MovieList from './MovieList';

vi.mock('../api/movies');

function mockDashboardApi() {
  vi.mocked(api.fetchYearsWithMultipleWinners).mockResolvedValue([{ year: 1986, winnerCount: 2 }]);
  vi.mocked(api.fetchStudiosWithWinCount).mockResolvedValue([{ name: 'Columbia Pictures', winCount: 7 }]);
  vi.mocked(api.fetchProducerIntervals).mockResolvedValue({
    min: [{ producer: 'Joel Silver', interval: 1, previousWin: 1990, followingWin: 1991 }],
    max: [{ producer: 'Matthew Vaughn', interval: 13, previousWin: 2002, followingWin: 2015 }],
  });
}

function moviesPage(title: string, totalPages = 3) {
  return {
    content: [{ id: 1, year: 1980, title, studios: [], producers: [], winner: true }],
    totalPages,
    totalElements: totalPages * 15,
    number: 0,
    size: 15,
  };
}

describe('Dashboard page', () => {
  it('loads and shows the data of the four panels', async () => {
    mockDashboardApi();
    renderWithStore(<Dashboard />);

    expect(await screen.findByText('1986')).toBeInTheDocument();
    expect(await screen.findByText('Columbia Pictures')).toBeInTheDocument();
    expect(await screen.findByText('Matthew Vaughn')).toBeInTheDocument();
    expect(await screen.findByText('Joel Silver')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'List movie winners by year' })).toBeInTheDocument();
  });

  it('keeps the other panels working when one request fails', async () => {
    mockDashboardApi();
    vi.mocked(api.fetchStudiosWithWinCount).mockRejectedValue(new Error('Request failed with status 500'));
    renderWithStore(<Dashboard />);

    expect(await screen.findByText('Could not load data: Request failed with status 500')).toBeInTheDocument();
    expect(await screen.findByText('1986')).toBeInTheDocument();
  });
});

describe('MovieList page', () => {
  it('loads the first page without filters', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(moviesPage("Can't Stop the Music"));
    renderWithStore(<MovieList />);

    expect(screen.getByRole('heading', { name: 'List movies' })).toBeInTheDocument();
    expect(await screen.findByText("Can't Stop the Music")).toBeInTheDocument();
    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 0, size: 15 });
  });

  it('requests the selected page from the server', async () => {
    vi.mocked(api.fetchMovies)
      .mockResolvedValueOnce(moviesPage('First page movie'))
      .mockResolvedValueOnce(moviesPage('Second page movie'));
    renderWithStore(<MovieList />);
    await screen.findByText('First page movie');

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(await screen.findByText('Second page movie')).toBeInTheDocument();
    expect(api.fetchMovies).toHaveBeenLastCalledWith({ page: 1, size: 15 });
  });

  it('combines the year and winner filters and goes back to the first page', async () => {
    vi.mocked(api.fetchMovies).mockResolvedValue(moviesPage('Any movie'));
    renderWithStore(<MovieList />);
    await screen.findByText('Any movie');

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    await userEvent.type(screen.getByPlaceholderText('Filter by year'), '1990');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Filter by winner' }), 'Yes');

    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 2, size: 15 });
    expect(api.fetchMovies).toHaveBeenCalledWith({ page: 0, size: 15, year: 1990 });
    expect(api.fetchMovies).toHaveBeenLastCalledWith({ page: 0, size: 15, year: 1990, winner: true });
  });

  it('shows a message when the API fails', async () => {
    vi.mocked(api.fetchMovies).mockRejectedValue(new Error('Request failed with status 500'));
    renderWithStore(<MovieList />);

    expect(await screen.findByText('Could not load data: Request failed with status 500')).toBeInTheDocument();
  });
});
