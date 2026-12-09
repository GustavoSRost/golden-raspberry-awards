import { useAppSelector } from '../../store';
import Card from '../molecules/Card';
import DataTable from '../molecules/DataTable';
import { tableMessage } from './helpers';

export default function MultipleWinnersPanel() {
  const { data, status, error } = useAppSelector((state) => state.dashboard.multipleWinners);

  return (
    <Card title="List years with multiple winners">
      <DataTable
        columns={[
          { header: 'Year', render: (row) => row.year },
          { header: 'Win Count', render: (row) => row.winnerCount },
        ]}
        rows={data}
        getRowKey={(row) => row.year}
        emptyMessage={tableMessage(status, error)}
      />
    </Card>
  );
}
