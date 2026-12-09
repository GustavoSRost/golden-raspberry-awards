import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from './api/movies';
import App from './App';
import { renderWithStore } from './testUtils';

vi.mock('./api/movies');

beforeEach(() => {
  vi.mocked(api.fetchYearsWithMultipleWinners).mockResolvedValue([{ year: 1986, winnerCount: 2 }]);
  vi.mocked(api.fetchStudiosWithWinCount).mockResolvedValue([]);
  vi.mocked(api.fetchProducerIntervals).mockResolvedValue({ min: [], max: [] });
  vi.mocked(api.fetchMovies).mockResolvedValue({
    content: [{ id: 1, year: 1980, title: "Can't Stop the Music", studios: [], producers: [], winner: true }],
    totalPages: 1,
    totalElements: 1,
    number: 0,
    size: 15,
  });
});

describe('App', () => {
  it('renders the header and the sidebar links', async () => {
    renderWithStore(<App />);

    expect(screen.getByRole('banner')).toHaveTextContent('Frontend React Test');
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'List' })).toHaveAttribute('href', '/list');
    expect(await screen.findByText('1986')).toBeInTheDocument();
  });

  it('shows the dashboard on the root route and marks its link as active', async () => {
    renderWithStore(<App />);

    expect(screen.getByRole('heading', { name: 'List years with multiple winners' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');
    await screen.findByText('1986');
  });

  it('shows the movie list on the list route', async () => {
    renderWithStore(<App />, { route: '/list' });

    expect(screen.getByRole('heading', { name: 'List movies' })).toBeInTheDocument();
    expect(await screen.findByText("Can't Stop the Music")).toBeInTheDocument();
  });

  it('navigates between pages without fetching the dashboard data again', async () => {
    renderWithStore(<App />);
    await screen.findByText('1986');

    await userEvent.click(screen.getByRole('link', { name: 'List' }));
    expect(await screen.findByRole('heading', { name: 'List movies' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'List' })).toHaveAttribute('aria-current', 'page');

    await userEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(await screen.findByText('1986')).toBeInTheDocument();

    expect(api.fetchYearsWithMultipleWinners).toHaveBeenCalledTimes(1);
    expect(api.fetchStudiosWithWinCount).toHaveBeenCalledTimes(1);
    expect(api.fetchProducerIntervals).toHaveBeenCalledTimes(1);
  });

  it('redirects unknown routes to the dashboard', async () => {
    renderWithStore(<App />, { route: '/unknown' });

    expect(screen.getByRole('heading', { name: 'List years with multiple winners' })).toBeInTheDocument();
    await screen.findByText('1986');
  });
});
