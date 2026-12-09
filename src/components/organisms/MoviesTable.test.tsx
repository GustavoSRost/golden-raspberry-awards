import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStore, stateWith } from '../../testUtils';
import MoviesTable from './MoviesTable';

const movies = [
  { id: 1, year: 1980, title: "Can't Stop the Music", studios: [], producers: [], winner: true },
  { id: 2, year: 1980, title: 'Cruising', studios: [], producers: [], winner: false },
];

function loadedState(overrides = {}) {
  return stateWith({ movies: { items: movies, totalPages: 14, status: 'succeeded', ...overrides } });
}

describe('MoviesTable', () => {
  it('renders the columns with filters in the header and one row per movie', () => {
    renderWithStore(<MoviesTable />, { state: loadedState() });

    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((header) => header.firstChild?.textContent)).toEqual(['ID', 'Year', 'Title', 'Winner?']);
    expect(within(headers[1]).getByPlaceholderText('Filter by year')).toBeInTheDocument();
    expect(within(headers[3]).getByRole('combobox', { name: 'Filter by winner' })).toBeInTheDocument();

    const rows = screen.getAllByRole('row').slice(1);
    expect(within(rows[0]).getAllByRole('cell').map((cell) => cell.textContent)).toEqual([
      '1',
      '1980',
      "Can't Stop the Music",
      'Yes',
    ]);
    expect(within(rows[1]).getAllByRole('cell')[3]).toHaveTextContent('No');
  });

  it('offers all, yes and no winner options', () => {
    renderWithStore(<MoviesTable />, { state: loadedState() });

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Yes/No', 'Yes', 'No']);
  });

  it('updates the year filter only for a complete year and clears it when emptied', async () => {
    const { store } = renderWithStore(<MoviesTable />, { state: loadedState({ page: 4 }) });
    const input = screen.getByPlaceholderText('Filter by year');

    await userEvent.type(input, '198');
    expect(store.getState().movies.year).toBeNull();
    expect(store.getState().movies.page).toBe(4);

    await userEvent.type(input, '6');
    expect(store.getState().movies.year).toBe(1986);
    expect(store.getState().movies.page).toBe(0);

    await userEvent.clear(input);
    expect(store.getState().movies.year).toBeNull();
  });

  it('updates the winner filter and goes back to the first page', async () => {
    const { store } = renderWithStore(<MoviesTable />, { state: loadedState({ page: 4 }) });
    const select = screen.getByRole('combobox', { name: 'Filter by winner' });

    await userEvent.selectOptions(select, 'No');
    expect(store.getState().movies.winner).toBe(false);
    expect(store.getState().movies.page).toBe(0);

    await userEvent.selectOptions(select, 'Yes');
    expect(store.getState().movies.winner).toBe(true);

    await userEvent.selectOptions(select, 'Yes/No');
    expect(store.getState().movies.winner).toBeNull();
  });

  it('keeps the filters visible from the store', () => {
    renderWithStore(<MoviesTable />, { state: loadedState({ year: 1990, winner: true }) });

    expect(screen.getByPlaceholderText('Filter by year')).toHaveValue(1990);
    expect(screen.getByRole('combobox', { name: 'Filter by winner' })).toHaveValue('true');
  });

  it('changes the page through the pagination', async () => {
    const { store } = renderWithStore(<MoviesTable />, { state: loadedState() });

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));

    expect(store.getState().movies.page).toBe(2);
  });

  it('shows a message and no pagination when no movie matches the filters', () => {
    renderWithStore(<MoviesTable />, { state: loadedState({ items: [], totalPages: 0 }) });

    expect(screen.getByText('No movies found')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('shows the error when loading fails', () => {
    renderWithStore(<MoviesTable />, {
      state: loadedState({ items: [], totalPages: 0, status: 'failed', error: 'Request failed with status 500' }),
    });

    expect(screen.getByText('Could not load data: Request failed with status 500')).toBeInTheDocument();
  });
});
