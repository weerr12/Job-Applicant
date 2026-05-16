import { Button } from './ui/button';

type PaginationProps = {
  page: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

const PAGE_SIZE = 6;

export function Pagination({ page, totalItems, totalPages, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => index + 1);
  const start = totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, totalItems);

  return (
    <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-neutral-700">
        Showing {start}-{end} of {totalItems.toLocaleString()} results
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          className="h-8 rounded-md border-neutral-300 px-3 text-xs"
          disabled={page === 1}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        {pages.map(item => (
          <Button
            className={`h-8 w-8 rounded-md border-neutral-300 px-0 text-xs ${
              page === item ? 'bg-black text-white hover:bg-black' : ''
            }`}
            key={item}
            size="sm"
            type="button"
            variant={page === item ? 'default' : 'outline'}
            onClick={() => onPageChange(item)}
          >
            {item}
          </Button>
        ))}
        {totalPages > 4 ? <span className="px-2 text-neutral-950">...</span> : null}
        {totalPages > 3 ? (
          <Button
            className="h-8 w-10 rounded-md border-neutral-300 px-0 text-xs"
            size="sm"
            type="button"
            variant="outline"
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </Button>
        ) : null}
        <Button
          className="h-8 rounded-md border-neutral-300 px-3 text-xs"
          disabled={page === totalPages}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
