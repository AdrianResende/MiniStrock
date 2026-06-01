import { api } from './api';

export async function listProducts({ limit, skip }) {
  const { data } = await api.get('/products', {
    params: { limit, skip },
  });

  return data;
}

export async function searchProducts({ query, limit, skip }) {
  const { data } = await api.get('/products/search', {
    params: { q: query, limit, skip },
  });

  return data;
}

export async function listCategories() {
  const { data } = await api.get('/products/category-list');
  return data;
}

export async function listProductsByCategory({ slug, limit, skip }) {
  const { data } = await api.get(`/products/category/${slug}`, {
    params: { limit, skip },
  });

  return data;
}

export async function getProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data;
}

export async function createProduct(payload) {
  const { data } = await api.post('/products/add', payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}
