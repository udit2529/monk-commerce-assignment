import { useState, useCallback } from 'react';
import { Product, ApiResponse } from '@/types/product';

const API_URL = 'https://stageapi.monkcommerce.app/task/products/search';

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchProducts = useCallback(async (search: string, pageNum: number, reset: boolean = false) => {
    setLoading(true);
    try {
      const url = new URL(API_URL);
      if (search) url.searchParams.set('search', search);
      url.searchParams.set('page', pageNum.toString());
      url.searchParams.set('limit', '10');

      const response = await fetch(url.toString(), {
        headers: {
          'x-api-key': '72njgfa948d9aS7gs5',
        },
      });
      
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data: Product[] = await response.json();
      
      if (reset) {
        setProducts(data);
      } else {
        setProducts(prev => [...prev, ...data]);
      }
      
      setHasMore(data.length === 10);
      setPage(pageNum);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(1);
    fetchProducts(query, 1, true);
  }, [fetchProducts]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchProducts(searchQuery, page + 1, false);
    }
  }, [loading, hasMore, searchQuery, page, fetchProducts]);

  const reset = useCallback(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
    setSearchQuery('');
  }, []);

  return {
    products,
    loading,
    hasMore,
    search,
    loadMore,
    reset,
    fetchProducts,
  };
};
