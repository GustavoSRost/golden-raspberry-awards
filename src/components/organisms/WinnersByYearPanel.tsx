import { useState, type FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { loadWinnersByYear } from '../../store/dashboardSlice';
import Button from '../atoms/Button';
import TextInput from '../atoms/TextInput';
import Card from '../molecules/Card';
import DataTable from '../molecules/DataTable';
import { parseYear, tableMessage } from './helpers';

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="3" />
      <line x1="15" y1="15" x2="22" y2="22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function WinnersByYearPanel() {
  const dispatch = useAppDispatch();
  const { data, status, error, searchedYear } = useAppSelector((state) => state.dashboard.winnersByYear);
  const [yearText, setYearText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const year = parseYear(yearText);
    if (year === null) {
      setValidationError('Please enter a valid year');
      return;
    }
    setValidationError(null);
    dispatch(loadWinnersByYear(year));
  }

  const emptyMessage = status === 'idle' ? undefined : tableMessage(status, error, `No winners found for ${searchedYear}`);

  return (
    <Card title="List movie winners by year">
      <form className="search" onSubmit={handleSubmit}>
        <TextInput
          type="number"
          placeholder="Search by year"
          aria-label="Search by year"
          value={yearText}
          onChange={(event) => setYearText(event.target.value)}
        />
        <Button type="submit" className="button--primary" aria-label="Search">
          <SearchIcon />
        </Button>
      </form>
      {validationError && (
        <p role="alert" className="error">
          {validationError}
        </p>
      )}
      <DataTable
        columns={[
          { header: 'Id', render: (row) => row.id },
          { header: 'Year', render: (row) => row.year },
          { header: 'Title', render: (row) => row.title },
        ]}
        rows={data}
        getRowKey={(row) => row.id}
        emptyMessage={emptyMessage}
      />
    </Card>
  );
}
