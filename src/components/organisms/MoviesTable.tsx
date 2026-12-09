import { useState, type ChangeEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { setPage, setWinnerFilter, setYearFilter } from '../../store/moviesSlice';
import Select from '../atoms/Select';
import TextInput from '../atoms/TextInput';
import DataTable from '../molecules/DataTable';
import Pagination from '../molecules/Pagination';
import { parseYear, tableMessage } from './helpers';

const winnerOptions = { '': null, true: true, false: false } as const;

export default function MoviesTable() {
  const dispatch = useAppDispatch();
  const { items, page, totalPages, year, winner, status, error } = useAppSelector((state) => state.movies);
  const [yearText, setYearText] = useState(year === null ? '' : String(year));

  function handleYearChange(event: ChangeEvent<HTMLInputElement>) {
    setYearText(event.target.value);
    const nextYear = parseYear(event.target.value);
    if (nextYear !== year) dispatch(setYearFilter(nextYear));
  }

  function handleWinnerChange(event: ChangeEvent<HTMLSelectElement>) {
    dispatch(setWinnerFilter(winnerOptions[event.target.value as keyof typeof winnerOptions]));
  }

  return (
    <>
      <DataTable
        columns={[
          { header: 'ID', render: (movie) => movie.id },
          {
            header: (
              <>
                <span>Year</span>
                <TextInput
                  type="number"
                  placeholder="Filter by year"
                  aria-label="Filter by year"
                  value={yearText}
                  onChange={handleYearChange}
                />
              </>
            ),
            render: (movie) => movie.year,
          },
          { header: 'Title', render: (movie) => movie.title },
          {
            header: (
              <>
                <span>Winner?</span>
                <Select aria-label="Filter by winner" value={winner === null ? '' : String(winner)} onChange={handleWinnerChange}>
                  <option value="">Yes/No</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              </>
            ),
            render: (movie) => (movie.winner ? 'Yes' : 'No'),
          },
        ]}
        rows={items}
        getRowKey={(movie) => movie.id}
        emptyMessage={tableMessage(status, error, 'No movies found')}
      />
      <Pagination page={page} totalPages={totalPages} onPageChange={(nextPage) => dispatch(setPage(nextPage))} />
    </>
  );
}
