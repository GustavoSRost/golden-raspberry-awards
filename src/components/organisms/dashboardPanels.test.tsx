import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../../api/movies';
import { renderWithStore, stateWith } from '../../testUtils';
import MultipleWinnersPanel from './MultipleWinnersPanel';
import ProducerIntervalsPanel from './ProducerIntervalsPanel';
import TopStudiosPanel from './TopStudiosPanel';
import WinnersByYearPanel from './WinnersByYearPanel';

vi.mock('../../api/movies');

function bodyRows(table: HTMLElement) {
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));
}

describe('MultipleWinnersPanel', () => {
  it('lists years with their win count', () => {
    renderWithStore(<MultipleWinnersPanel />, {
      state: stateWith({
        dashboard: {
          multipleWinners: {
            data: [{ year: 1986, winnerCount: 2 }, { year: 1990, winnerCount: 2 }],
            status: 'succeeded',
            error: null,
          },
        },
      }),
    });

    expect(screen.getByRole('heading', { name: 'List years with multiple winners' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Year', 'Win Count']);
    expect(bodyRows(screen.getByRole('table'))).toEqual([['1986', '2'], ['1990', '2']]);
  });

  it('shows a loading message', () => {
    renderWithStore(<MultipleWinnersPanel />, {
      state: stateWith({ dashboard: { multipleWinners: { data: [], status: 'loading', error: null } } }),
    });

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows a message when the list is empty', () => {
    renderWithStore(<MultipleWinnersPanel />, {
      state: stateWith({ dashboard: { multipleWinners: { data: [], status: 'succeeded', error: null } } }),
    });

    expect(screen.getByText('No data found')).toBeInTheDocument();
  });

  it('shows the error when loading fails', () => {
    renderWithStore(<MultipleWinnersPanel />, {
      state: stateWith({
        dashboard: { multipleWinners: { data: [], status: 'failed', error: 'Request failed with status 500' } },
      }),
    });

    expect(screen.getByText('Could not load data: Request failed with status 500')).toBeInTheDocument();
  });
});

describe('TopStudiosPanel', () => {
  it('shows only the top three studios including ties', () => {
    renderWithStore(<TopStudiosPanel />, {
      state: stateWith({
        dashboard: {
          studios: {
            data: [
              { name: 'Warner Bros.', winCount: 5 },
              { name: 'Columbia Pictures', winCount: 6 },
              { name: 'Paramount Pictures', winCount: 6 },
              { name: 'MGM', winCount: 3 },
            ],
            status: 'succeeded',
            error: null,
          },
        },
      }),
    });

    expect(screen.getByRole('heading', { name: 'Top 3 studios with winners' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Name', 'Win Count']);
    expect(bodyRows(screen.getByRole('table'))).toEqual([
      ['Columbia Pictures', '6'],
      ['Paramount Pictures', '6'],
      ['Warner Bros.', '5'],
    ]);
  });

  it('shows a message when there are no studios', () => {
    renderWithStore(<TopStudiosPanel />, {
      state: stateWith({ dashboard: { studios: { data: [], status: 'succeeded', error: null } } }),
    });

    expect(screen.getByText('No data found')).toBeInTheDocument();
  });
});

describe('ProducerIntervalsPanel', () => {
  it('shows maximum and minimum intervals in separate tables', () => {
    renderWithStore(<ProducerIntervalsPanel />, {
      state: stateWith({
        dashboard: {
          producerIntervals: {
            data: {
              max: [{ producer: 'Matthew Vaughn', interval: 13, previousWin: 2002, followingWin: 2015 }],
              min: [
                { producer: 'Joel Silver', interval: 1, previousWin: 1990, followingWin: 1991 },
                { producer: 'Bo Derek', interval: 1, previousWin: 1984, followingWin: 1985 },
              ],
            },
            status: 'succeeded',
            error: null,
          },
        },
      }),
    });

    expect(
      screen.getByRole('heading', { name: 'Producers with longest and shortest interval between wins' }),
    ).toBeInTheDocument();
    const [maxTable, minTable] = screen.getAllByRole('table');
    expect(screen.getByRole('heading', { name: 'Maximum' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Minimum' })).toBeInTheDocument();
    expect(within(maxTable).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Producer',
      'Interval',
      'Previous Year',
      'Following Year',
    ]);
    expect(bodyRows(maxTable)).toEqual([['Matthew Vaughn', '13', '2002', '2015']]);
    expect(bodyRows(minTable)).toEqual([
      ['Joel Silver', '1', '1990', '1991'],
      ['Bo Derek', '1', '1984', '1985'],
    ]);
  });

  it('shows the error in both tables when loading fails', () => {
    renderWithStore(<ProducerIntervalsPanel />, {
      state: stateWith({
        dashboard: {
          producerIntervals: { data: { min: [], max: [] }, status: 'failed', error: 'Network error' },
        },
      }),
    });

    expect(screen.getAllByText('Could not load data: Network error')).toHaveLength(2);
  });
});

describe('WinnersByYearPanel', () => {
  const winner = {
    id: 36,
    year: 1986,
    title: 'Howard the Duck',
    studios: [],
    producers: [],
    winner: true,
  };

  it('renders the search field and an empty table before searching', () => {
    renderWithStore(<WinnersByYearPanel />);

    expect(screen.getByRole('heading', { name: 'List movie winners by year' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search by year')).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Id', 'Year', 'Title']);
    expect(screen.getAllByRole('row')).toHaveLength(1);
  });

  it('searches the typed year and lists the winners', async () => {
    vi.mocked(api.fetchWinnersByYear).mockResolvedValue([winner]);
    renderWithStore(<WinnersByYearPanel />);

    await userEvent.type(screen.getByPlaceholderText('Search by year'), '1986');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(api.fetchWinnersByYear).toHaveBeenCalledWith(1986);
    expect(await screen.findByText('Howard the Duck')).toBeInTheDocument();
    expect(bodyRows(screen.getByRole('table'))).toEqual([['36', '1986', 'Howard the Duck']]);
  });

  it('searches when pressing Enter', async () => {
    vi.mocked(api.fetchWinnersByYear).mockResolvedValue([winner]);
    renderWithStore(<WinnersByYearPanel />);

    await userEvent.type(screen.getByPlaceholderText('Search by year'), '1986{Enter}');

    expect(api.fetchWinnersByYear).toHaveBeenCalledWith(1986);
  });

  it('tells the user when the year has no winners', async () => {
    vi.mocked(api.fetchWinnersByYear).mockResolvedValue([]);
    renderWithStore(<WinnersByYearPanel />);

    await userEvent.type(screen.getByPlaceholderText('Search by year'), '1900');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No winners found for 1900')).toBeInTheDocument();
  });

  it('asks for a valid year and does not search when the input is invalid', async () => {
    renderWithStore(<WinnersByYearPanel />);

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid year');

    await userEvent.type(screen.getByPlaceholderText('Search by year'), '19');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(api.fetchWinnersByYear).not.toHaveBeenCalled();
  });

  it('shows the error when the search fails', async () => {
    vi.mocked(api.fetchWinnersByYear).mockRejectedValue(new Error('Request failed with status 500'));
    renderWithStore(<WinnersByYearPanel />);

    await userEvent.type(screen.getByPlaceholderText('Search by year'), '1986{Enter}');

    expect(await screen.findByText('Could not load data: Request failed with status 500')).toBeInTheDocument();
  });
});
