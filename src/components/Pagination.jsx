function getPageList(current, total) {
  if (total <= 3) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 2) return [1, 2, '...', total];
  if (current >= total - 2) return [1, '...', total - 2, total - 1, total];
  return [1, '...', current, '...', total];
}

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = getPageList(currentPage, totalPages);

  function go(page) {
    if (page < 1 || page > totalPages) return;
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button onClick={() => go(currentPage - 1)} disabled={currentPage === 1}>
        Tidigare
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`dots-${i}`} className="page-dots">…</span>
        ) : (
          <button
            key={p}
            className={p === currentPage ? 'page-num active' : 'page-num'}
            onClick={() => go(p)}
            aria-current={p === currentPage ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}

      <button onClick={() => go(currentPage + 1)} disabled={currentPage === totalPages}>
        Nästa
      </button>
    </nav>
  );
}