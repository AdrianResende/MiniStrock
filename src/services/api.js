import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@ministock:token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function clearStoredToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function saveStoredToken(token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getStoredToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export const api = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const token = await getStoredToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.code === 'ECONNABORTED' || !error.response) {
      return Promise.reject(new Error('Sem conexão, tente novamente.'));
    }

    const status = error.response.status;

    if (status === 401) {
      await clearStoredToken();

      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }

      return Promise.reject(new Error('Sessão expirada. Faça login novamente.'));
    }

    if (status === 404) {
      return Promise.reject(new Error('Recurso não encontrado.'));
    }

    if (status >= 500) {
      return Promise.reject(new Error('Erro no servidor, tente novamente.'));
    }

    const message = error.response?.data?.message || 'Não foi possível concluir a operação.';
    return Promise.reject(new Error(message));
  }
);

export const storageKeys = {
  token: TOKEN_KEY,
};
