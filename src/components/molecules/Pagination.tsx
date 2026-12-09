import Button from '../atoms/Button';

const VISIBLE_PAGES = 5;

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function visiblePages(page: number, totalPages: number): number[] {
  const start = Math.max(0, Math.min(page - Math.floor(VISIBLE_PAGES / 2), totalPages - VISIBLE_PAGES));
  const end = Math.min(totalPages, start + VISIBLE_PAGES);
  return Array.from({ length: end - start }, (_, index) => start + index);
}

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 0) return null;

  const isFirst = page === 0;
  const isLast = page >= totalPages - 1;

  return (
    <nav className="pagination" aria-label="Pagination">
      <Button aria-label="First page" disabled={isFirst} onClick={() => onPageChange(0)}>
        «
      </Button>
      <Button aria-label="Previous page" disabled={isFirst} onClick={() => onPageChange(page - 1)}>
        ‹
      </Button>
      {visiblePages(page, totalPages).map((pageIndex) => (
        <Button
          key={pageIndex}
          aria-label={`Page ${pageIndex + 1}`}
          aria-current={pageIndex === page ? 'page' : undefined}
          className={pageIndex === page ? 'button--active' : ''}
          onClick={() => onPageChange(pageIndex)}
        >
          {pageIndex + 1}
        </Button>
      ))}
      <Button aria-label="Next page" disabled={isLast} onClick={() => onPageChange(page + 1)}>
        ›
      </Button>
      <Button aria-label="Last page" disabled={isLast} onClick={() => onPageChange(totalPages - 1)}>
        »
      </Button>
    </nav>
  );
}
