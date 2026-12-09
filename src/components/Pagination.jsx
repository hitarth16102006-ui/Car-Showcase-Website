export default function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  return (
    <nav className="av-pagination" aria-label="Car list pages">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1}>Previous</button>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
        <button
          type="button"
          key={pageNumber}
          aria-current={pageNumber === page ? 'page' : undefined}
          className={pageNumber === page ? 'is-current' : ''}
          onClick={() => onChange(pageNumber)}
        >
          {pageNumber}
        </button>
      ))}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === pageCount}>Next</button>
    </nav>
  );
}
