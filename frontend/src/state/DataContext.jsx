import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async ({ page: requestedPage = 1, q = '', limit = 20, signal } = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(requestedPage),
        limit: String(limit),
      });
      if (q) {
        params.set('q', q);
      }

      const res = await fetch(`/api/items?${params}`, { signal });
      if (!res.ok) {
        throw new Error(`Failed to fetch items (${res.status})`);
      }

      const json = await res.json();
      if (signal?.aborted) {
        return;
      }

      setItems(json.items);
      setTotal(json.total);
      setPage(json.page);
      setPageSize(json.pageSize);
      setTotalPages(json.totalPages);
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted) {
        return;
      }
      setError(err.message || 'Failed to fetch items');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <DataContext.Provider
      value={{
        items,
        total,
        page,
        pageSize,
        totalPages,
        loading,
        error,
        fetchItems,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
