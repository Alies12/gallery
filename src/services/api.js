const API_URL = 'http://localhost:3001/api';

const getToken = () => localStorage.getItem('token');

const headers = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

export const api = {
  // Авторизация
  async register(username, email, password) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async login(username, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getProfile() {
    const response = await fetch(`${API_URL}/auth/profile`, {
      headers: headers()
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        throw new Error('Token expired');
      }
      throw new Error('Ошибка загрузки профиля');
    }
    return await response.json();
  },

  // Обновить аватар
  async updateAvatar(avatar_url) {
    const response = await fetch(`${API_URL}/auth/avatar`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ avatar_url })
    });
    if (!response.ok) {
      throw new Error('Ошибка обновления аватара');
    }
    return await response.json();
  },

  // Фотографии
  async getPhotos() {
    const token = getToken();
    const fetchHeaders = { 'Content-Type': 'application/json' };
    if (token) {
      fetchHeaders['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/photos`, {
      headers: fetchHeaders
    });
    if (!response.ok) throw new Error('Ошибка загрузки фото');
    return await response.json();
  },

  async uploadPhoto(photoData) {
    const response = await fetch(`${API_URL}/photos`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        title: photoData.title,
        description: photoData.description,
        image_data: photoData.imageUrl,
      }),
    });
    if (!response.ok) throw new Error('Ошибка загрузки фото');
    return await response.json();
  },

  async deletePhoto(id) {
    const response = await fetch(`${API_URL}/photos/${id}`, {
      method: 'DELETE',
      headers: headers()
    });
    if (!response.ok) throw new Error('Ошибка удаления фото');
    return await response.json();
  },

  async likePhoto(id) {
    const response = await fetch(`${API_URL}/photos/${id}/like`, {
      method: 'PUT',
      headers: headers()
    });
    if (!response.ok) throw new Error('Ошибка при лайке');
    return await response.json();
  },
};