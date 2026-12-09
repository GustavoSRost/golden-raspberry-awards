import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Card from './Card';
import DataTable from './DataTable';
import Pagination from './Pagination';

describe('Card', () => {
  it('renders a heading and its content', () => {
    render(<Card title="Top 3 studios with winners">content</Card>);

    expect(screen.getByRole('heading', { name: 'Top 3 studios with winners' })).toBeInTheDocument();
    expect(screen.getByText('content')).toBeInTheDocument();
  });
});

describe('DataTable', () => {
  const columns = [
    { header: 'Year', render: (row: { year: number; count: number }) => row.year },
    { header: 'Win Count', render: (row: { year: number; count: number }) => row.count },
  ];

  it('renders headers and one row per item', () => {
    render(
      <DataTable
        columns={columns}
        rows={[{ year: 1986, count: 2 }, { year: 1990, count: 2 }]}
        getRowKey={(row) => row.year}
      />,
    );

    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Year', 'Win Count']);
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['1986', '2']);
  });

  it('shows the message in a single row when there are no items', () => {
    render(<DataTable columns={columns} rows={[]} getRowKey={(row) => row.year} emptyMessage="No data found" />);

    const cell = screen.getByRole('cell', { name: 'No data found' });
    expect(cell).toHaveAttribute('colspan', '2');
  });

  it('renders only the headers when there are no items and no message', () => {
    render(<DataTable columns={columns} rows={[]} getRowKey={(row) => row.year} />);

    expect(screen.getAllByRole('row')).toHaveLength(1);
  });
});

describe('Pagination', () => {
  function renderPagination(page: number, totalPages: number) {
    const onPageChange = vi.fn();
    render(<Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />);
    return onPageChange;
  }

  function pageNumbers() {
    return screen.getAllByRole('button', { name: /^Page \d+$/ }).map((button) => button.textContent);
  }

  it('renders nothing when there are no pages', () => {
    const { container } = render(<Pagination page={0} totalPages={0} onPageChange={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('shows at most five page numbers starting at the first page', () => {
    renderPagination(0, 14);

    expect(pageNumbers()).toEqual(['1', '2', '3', '4', '5']);
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });

  it('centers the page numbers around the current page', () => {
    renderPagination(6, 14);

    expect(pageNumbers()).toEqual(['5', '6', '7', '8', '9']);
  });

  it('keeps five page numbers when the current page is the last one', () => {
    renderPagination(13, 14);

    expect(pageNumbers()).toEqual(['10', '11', '12', '13', '14']);
  });

  it('shows every page when there are fewer than five', () => {
    renderPagination(0, 2);

    expect(pageNumbers()).toEqual(['1', '2']);
  });

  it('disables first and previous on the first page', () => {
    renderPagination(0, 14);

    expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Last page' })).toBeEnabled();
  });

  it('disables next and last on the last page', () => {
    renderPagination(13, 14);

    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
  });

  it('reports the zero-based page for each control', async () => {
    const onPageChange = renderPagination(6, 14);

    await userEvent.click(screen.getByRole('button', { name: 'First page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 9' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Last page' }));

    expect(onPageChange.mock.calls).toEqual([[0], [5], [8], [7], [13]]);
  });
});
