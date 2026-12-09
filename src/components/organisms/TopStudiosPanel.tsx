import { useAppSelector } from '../../store';
import { getTopStudios } from '../../store/dashboardSlice';
import Card from '../molecules/Card';
import DataTable from '../molecules/DataTable';
import { tableMessage } from './helpers';

export default function TopStudiosPanel() {
  const { data, status, error } = useAppSelector((state) => state.dashboard.studios);

  return (
    <Card title="Top 3 studios with winners">
      <DataTable
        columns={[
          { header: 'Name', render: (row) => row.name },
          { header: 'Win Count', render: (row) => row.winCount },
        ]}
        rows={getTopStudios(data)}
        getRowKey={(row) => row.name}
        emptyMessage={tableMessage(status, error)}
      />
    </Card>
  );
}
