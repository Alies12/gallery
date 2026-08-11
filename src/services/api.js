const API_URL = 'http://localhost:3001/api';

export const api = {
  // Получить все фото
  async getPhotos() {
    const response = await fetch(`${API_URL}/photos`);
    if (!response.ok) throw new Error('Ошибка загрузки фото');
    return await response.json();
  },

  // Загрузить фото (base64)
  async uploadPhoto(photoData) {
    const response = await fetch(`${API_URL}/photos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: photoData.title,
        description: photoData.description,
        image_data: photoData.imageUrl,
      }),
    });
    if (!response.ok) throw new Error('Ошибка загрузки фото');
    return await response.json();
  },

  // Удалить фото
  async deletePhoto(id) {
    const response = await fetch(`${API_URL}/photos/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Ошибка удаления фото');
    return await response.json();
  },

  // Поставить лайк
  async likePhoto(id) {
    const response = await fetch(`${API_URL}/photos/${id}/like`, {
      method: 'PUT',
    });
    if (!response.ok) throw new Error('Ошибка при лайке');
    return await response.json();
  },
};