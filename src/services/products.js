import { api } from './api';
import { translateProductText } from '../utils/productTranslations';

function mapProductToPtBr(product) {
  if (!product) {
    return product;
  }

  return {
    ...product,
    title: translateProductText(product.title),
    description: translateProductText(product.description),
  };
}

function mapProductListResponseToPtBr(data) {
  return {
    ...data,
    products: (data.products || []).map(mapProductToPtBr),
  };
}

export async function listProducts({ limit, skip }) {
  const { data } = await api.get('/products', {
    params: { limit, skip },
  });

  return mapProductListResponseToPtBr(data);
}

export async function searchProducts({ query, limit, skip }) {
  const { data } = await api.get('/products/search', {
    params: { q: query, limit, skip },
  });

  return mapProductListResponseToPtBr(data);
}

export async function listCategories() {
  const { data } = await api.get('/products/category-list');
  return data;
}

export async function listProductsByCategory({ slug, limit, skip }) {
  const { data } = await api.get(`/products/category/${slug}`, {
    params: { limit, skip },
  });

  return mapProductListResponseToPtBr(data);
}

export async function getProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return mapProductToPtBr(data);
}

export async function createProduct(payload) {
  const { data } = await api.post('/products/add', payload);
  return mapProductToPtBr(data);
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload);
  return mapProductToPtBr(data);
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}
