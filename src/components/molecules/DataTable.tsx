import type { Key, ReactNode } from 'react';

export interface Column<T> {
  header: ReactNode;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => Key;
  emptyMessage?: string;
}

export default function DataTable<T>({ columns, rows, getRowKey, emptyMessage }: DataTableProps<T>) {
  return (
    <table className="table">
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={index}>{column.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)}>
            {columns.map((column, index) => (
              <td key={index}>{column.render(row)}</td>
            ))}
          </tr>
        ))}
        {rows.length === 0 && emptyMessage && (
          <tr>
            <td colSpan={columns.length} className="table__message">
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
