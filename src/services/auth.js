import { api } from './api';

export async function loginRequest({ username, password }) {
  const { data } = await api.post('/auth/login', {
    username,
    password,
    expiresInMins: 60,
  });

  const token = data.accessToken || data.token;

  return {
    token,
    user: {
      id: data.id,
      firstName: data.firstName,
      lastName: data.lastName,
      username: data.username,
      image: data.image,
    },
  };
}
