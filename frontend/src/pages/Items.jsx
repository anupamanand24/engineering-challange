import React, { useEffect, useState } from 'react';
import { FixedSizeList } from 'react-window';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

const ROW_HEIGHT = 40;
const LIST_MAX_HEIGHT = 500;
const PAGE_SIZE = 20;

function Items() {
  const { items, total, page, pageSize, totalPages, loading, error, fetchItems } = useData();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    fetchItems({
      page: currentPage,
      q: debouncedSearch,
      limit: PAGE_SIZE,
      signal: controller.signal,
    }).catch(() => {});

    return () => controller.abort();
  }, [debouncedSearch, currentPage, fetchItems]);

  const handleRetry = () => {
    fetchItems({
      page: currentPage,
      q: debouncedSearch,
      limit: PAGE_SIZE,
    }).catch(() => {});
  };

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const listHeight = Math.min(Math.max(items.length * ROW_HEIGHT, ROW_HEIGHT), LIST_MAX_HEIGHT);

  const Row = ({ index, style }) => {
    const item = items[index];
    return (
      <div style={{ ...style, display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee' }}>
        <Link to={`/items/${item.id}`} style={{ padding: '0 16px', textDecoration: 'none', color: '#2563eb' }}>
          {item.name}
        </Link>
      </div>
    );
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 16 }}>
        <label htmlFor="item-search" style={{ fontWeight: 500 }}>
          Search
        </label>
        <input
          id="item-search"
          type="search"
          aria-label="Search items by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name..."
          style={{ flex: '1 1 200px', padding: '8px 12px', borderRadius: 4, border: '1px solid #ccc' }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => p - 1)}
            disabled={page <= 1 || loading}
            aria-disabled={page <= 1 || loading}
            aria-label="Previous page"
            style={{ padding: '8px 16px', cursor: page <= 1 || loading ? 'not-allowed' : 'pointer' }}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={page >= totalPages || loading}
            aria-disabled={page >= totalPages || loading}
            aria-label="Next page"
            style={{ padding: '8px 16px', cursor: page >= totalPages || loading ? 'not-allowed' : 'pointer' }}
          >
            Next
          </button>
        </div>
      </div>

      {loading && (
        <div aria-live="polite" aria-busy="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              style={{
                height: ROW_HEIGHT,
                marginBottom: 4,
                background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
                backgroundSize: '200% 100%',
                borderRadius: 4,
              }}
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div role="alert" style={{ color: '#b91c1c', marginBottom: 16 }}>
          <p>{error}</p>
          <button type="button" onClick={handleRetry} style={{ padding: '8px 16px' }}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <p>No items found{debouncedSearch ? ` for "${debouncedSearch}"` : ''}.</p>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <p style={{ marginBottom: 8, color: '#555' }}>
            Showing {start}–{end} of {total}
          </p>
          <div role="list" aria-label="Items">
            <FixedSizeList
              height={listHeight}
              itemCount={items.length}
              itemSize={ROW_HEIGHT}
              width="100%"
            >
              {Row}
            </FixedSizeList>
          </div>
        </>
      )}
    </div>
  );
}

export default Items;
