export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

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

      {pages.map((p) => (
        <button
          key={p}
          className={p === currentPage ? 'page-num active' : 'page-num'}
          onClick={() => go(p)}
          aria-current={p === currentPage ? 'page' : undefined}
        >
          {p}
        </button>
      ))}

      <button onClick={() => go(currentPage + 1)} disabled={currentPage === totalPages}>
        Nästa
      </button>
    </nav>
  );
}