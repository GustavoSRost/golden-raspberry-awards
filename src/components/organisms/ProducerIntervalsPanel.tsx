import type { ProducerInterval } from '../../api/movies';
import { useAppSelector } from '../../store';
import Card from '../molecules/Card';
import DataTable, { type Column } from '../molecules/DataTable';
import { tableMessage } from './helpers';

const columns: Column<ProducerInterval>[] = [
  { header: 'Producer', render: (row) => row.producer },
  { header: 'Interval', render: (row) => row.interval },
  { header: 'Previous Year', render: (row) => row.previousWin },
  { header: 'Following Year', render: (row) => row.followingWin },
];

const rowKey = (row: ProducerInterval) => `${row.producer}-${row.previousWin}-${row.followingWin}`;

export default function ProducerIntervalsPanel() {
  const { data, status, error } = useAppSelector((state) => state.dashboard.producerIntervals);
  const message = tableMessage(status, error);

  return (
    <Card title="Producers with longest and shortest interval between wins">
      <h3 className="card__subtitle">Maximum</h3>
      <DataTable columns={columns} rows={data.max} getRowKey={rowKey} emptyMessage={message} />
      <h3 className="card__subtitle">Minimum</h3>
      <DataTable columns={columns} rows={data.min} getRowKey={rowKey} emptyMessage={message} />
    </Card>
  );
}
