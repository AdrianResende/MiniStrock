import { createContext, useContext, useMemo, useState } from 'react';
import {
  createProduct,
  deleteProduct,
  getProductById,
  listCategories,
  listProducts,
  listProductsByCategory,
  updateProduct,
} from '../services/products';

const ProductsContext = createContext(null);
const PAGE_SIZE = 10;
const QUERY_FETCH_LIMIT = 100;

function normalizeId(id) {
  return String(id);
}

function isSameId(left, right) {
  return normalizeId(left) === normalizeId(right);
}

function buildCreatedProduct(baseProduct) {
  return {
    ...baseProduct,
    id: baseProduct.id || Date.now(),
    thumbnail: baseProduct.thumbnail || 'https://via.placeholder.com/300x200?text=MiniStock',
  };
}

function matchesFilters(product, query, category) {
  const normalizedQuery = query.trim().toLowerCase();

  const queryOk = normalizedQuery
    ? product.title?.toLowerCase().includes(normalizedQuery) ||
      product.description?.toLowerCase().includes(normalizedQuery)
    : true;

  const categoryOk = category === 'all' ? true : product.category === category;

  return queryOk && categoryOk;
}

async function fetchAllForQuery({ nextCategory }) {
  let accumulated = [];
  let currentSkip = 0;
  let expectedTotal = 0;

  while (true) {
    const response = nextCategory !== 'all'
      ? await listProductsByCategory({
          slug: nextCategory,
          limit: QUERY_FETCH_LIMIT,
          skip: currentSkip,
        })
      : await listProducts({
          limit: QUERY_FETCH_LIMIT,
          skip: currentSkip,
        });

    const products = response.products || [];
    accumulated = [...accumulated, ...products];
    expectedTotal = response.total || accumulated.length;
    currentSkip += QUERY_FETCH_LIMIT;

    if (!products.length || accumulated.length >= expectedTotal) {
      break;
    }
  }

  return {
    products: accumulated,
    total: accumulated.length,
  };
}

export function ProductsProvider({ children }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [localCreated, setLocalCreated] = useState([]);
  const [localUpdatedById, setLocalUpdatedById] = useState({});
  const [localDeletedIds, setLocalDeletedIds] = useState([]);

  function applyLocalChanges(remoteItems, filterQuery = query, filterCategory = category) {
    const deletedSet = new Set(localDeletedIds.map(normalizeId));

    const mergedRemote = remoteItems
      .filter((product) => !deletedSet.has(normalizeId(product.id)))
      .map((product) => localUpdatedById[normalizeId(product.id)] || product)
      .filter((product) => matchesFilters(product, filterQuery, filterCategory));

    const localOnly = localCreated.filter((product) =>
      matchesFilters(product, filterQuery, filterCategory)
    );

    return [...localOnly, ...mergedRemote];
  }

  async function fetchCategories() {
    try {
      const data = await listCategories();
      setCategories(data);
    } catch {
      setCategories([]);
    }
  }

  async function fetchProducts({ reset = false, nextQuery = query, nextCategory = category } = {}) {
    const newSkip = reset ? 0 : skip;

    if (reset) {
      setLoading(true);
      setError('');
    }

    try {
      let response;

      if (nextQuery.trim()) {
        response = await fetchAllForQuery({
          nextCategory,
        });
      } else if (nextCategory !== 'all') {
        response = await listProductsByCategory({
          slug: nextCategory,
          limit: PAGE_SIZE,
          skip: newSkip,
        });
      } else {
        response = await listProducts({
          limit: PAGE_SIZE,
          skip: newSkip,
        });
      }

      const base = reset ? response.products : [...items, ...response.products];
      const uniqueById = Object.values(
        base.reduce((acc, product) => {
          acc[product.id] = product;
          return acc;
        }, {})
      );

      const mergedProducts = applyLocalChanges(uniqueById, nextQuery, nextCategory);

      setItems(mergedProducts);
      setSkip(newSkip + PAGE_SIZE);
      setTotal(response.total || 0);
      setQuery(nextQuery);
      setCategory(nextCategory);
    } catch (err) {
      setError(err.message || 'Falha ao carregar produtos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function loadInitialData() {
    await fetchCategories();
    await fetchProducts({ reset: true, nextQuery: '', nextCategory: 'all' });
  }

  async function loadMore() {
    if (loading || refreshing || items.length >= total + localCreated.length) {
      return;
    }

    await fetchProducts();
  }

  async function refresh() {
    setRefreshing(true);
    await fetchProducts({ reset: true });
  }

  async function applyFilters({ nextQuery, nextCategory }) {
    await fetchProducts({
      reset: true,
      nextQuery: nextQuery ?? query,
      nextCategory: nextCategory ?? category,
    });
  }

  async function getById(id) {
    if (localDeletedIds.some((localId) => isSameId(localId, id))) {
      throw new Error('Produto removido localmente.');
    }

    const localItem = localCreated.find((product) => isSameId(product.id, id));

    if (localItem) {
      return localItem;
    }

    const key = normalizeId(id);

    if (localUpdatedById[key]) {
      return localUpdatedById[key];
    }

    return getProductById(id);
  }

  async function create(data) {
    const response = await createProduct(data);
    const product = buildCreatedProduct({ ...data, ...response });

    setLocalCreated((prev) => [product, ...prev]);

    if (matchesFilters(product, query, category)) {
      setItems((prev) => [product, ...prev]);
    }

    return product;
  }

  async function update(id, data) {
    const response = await updateProduct(id, data);
    const key = normalizeId(id);
    const updatedProduct = {
      ...response,
      ...data,
      id,
    };

    setLocalCreated((prev) =>
      prev.map((product) => (isSameId(product.id, id) ? { ...product, ...updatedProduct } : product))
    );
    setLocalUpdatedById((prev) => ({ ...prev, [key]: updatedProduct }));
    setItems((prev) =>
      prev.map((product) => (isSameId(product.id, id) ? { ...product, ...updatedProduct } : product))
    );

    return updatedProduct;
  }

  async function remove(id) {
    const isLocalOnly = localCreated.some((product) => isSameId(product.id, id));

    if (!isLocalOnly) {
      await deleteProduct(id);
    }

    setLocalDeletedIds((prev) => [...prev, normalizeId(id)]);
    setLocalCreated((prev) => prev.filter((product) => !isSameId(product.id, id)));
    setLocalUpdatedById((prev) => {
      const clone = { ...prev };
      delete clone[normalizeId(id)];
      return clone;
    });
    setItems((prev) => prev.filter((product) => !isSameId(product.id, id)));
  }

  const value = useMemo(
    () => ({
      items,
      categories,
      query,
      category,
      loading,
      refreshing,
      error,
      hasMore: items.length < total + localCreated.length,
      loadInitialData,
      loadMore,
      refresh,
      applyFilters,
      getById,
      create,
      update,
      remove,
    }),
    [items, categories, query, category, loading, refreshing, error, total, localCreated.length]
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error('useProducts deve ser usado dentro de ProductsProvider');
  }

  return context;
}
