import { useState, useEffect } from 'react'
import './PhotoCard.css'

function PhotoCard({ photo, index = 0, onDelete, onLike, isOwner, isAuthenticated }) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [imageSize, setImageSize] = useState('...')
  const [isGif, setIsGif] = useState(false)

  useEffect(() => {
    const imageUrl = photo.imageUrl || photo.image_data
    if (imageUrl) {
      if (imageUrl.startsWith('data:image/gif') || 
          photo.fileType === 'image/gif' ||
          imageUrl.toLowerCase().includes('.gif')) {
        setIsGif(true)
      }
      getImageSize(imageUrl)
    }
  }, [photo.imageUrl, photo.image_data, photo.fileType])

  const getImageSize = async (imageUrl) => {
    try {
      if (!imageUrl) {
        setImageSize('0.00 МБ')
        return
      }
      if (imageUrl.startsWith('data:')) {
        const base64 = imageUrl.split(',')[1]
        const sizeInBytes = (base64.length * 3) / 4
        const sizeInMB = sizeInBytes / (1024 * 1024)
        setImageSize(`${sizeInMB.toFixed(2)} МБ`)
      } else {
        setImageSize('Размер неизвестен')
      }
    } catch (error) {
      console.error('Ошибка получения размера:', error)
      setImageSize('Размер неизвестен')
    }
  }

  const getFormattedDate = () => {
    const dateString = photo.date || photo.created_at
    if (dateString) {
      const date = new Date(dateString)
      if (!isNaN(date.getTime())) {
        const options = { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }
        return date.toLocaleDateString('ru-RU', options)
      }
    }
    return new Date().toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      alert('Войдите, чтобы удалять фото')
      return
    }
    if (!isOwner) {
      alert('Вы можете удалять только свои фото')
      return
    }
    if (window.confirm('Удалить это фото?')) {
      onDelete(photo.id)
    }
  }

  const handleLike = (e) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      alert('Войдите, чтобы ставить лайки')
      return
    }
    onLike(photo.id)
  }

  const formattedDate = getFormattedDate()

  return (
    <>
      <div className="photo-card" onClick={() => setIsFullscreen(true)}>
        <div className="photo-card__id">
          #{String(index + 1).padStart(3, '0')}
          {isGif && <span className="photo-card__gif-badge">GIF</span>}
          {photo.author && (
            <span className="photo-card__author">от {photo.author}</span>
          )}
        </div>
        <div className="photo-card__image-container">
          <img 
            src={photo.imageUrl || photo.image_data} 
            alt={photo.title}
            className="photo-card__image"
            loading="lazy"
          />
        </div>
        
        <div className="photo-card__info">
          <h3 className="photo-card__title">{photo.title}</h3>
          {photo.description && (
            <p className="photo-card__description">{photo.description}</p>
          )}
          <div className="photo-card__meta">
            <span className="photo-card__date">
              <span className="photo-card__meta-label">Создано</span> {formattedDate}
            </span>
            <span className="photo-card__size">
              <span className="photo-card__meta-label">Размер</span> {imageSize}
            </span>
            {isGif && (
              <span className="photo-card__type">
                <span className="photo-card__meta-label">Тип</span> GIF
              </span>
            )}
          </div>
        </div>

        <div className="photo-card__actions">
          <button 
            className={`photo-card__btn photo-card__btn--like ${
              !isAuthenticated ? 'photo-card__btn--disabled' : ''
            } ${photo.user_liked ? 'photo-card__btn--liked' : ''}`}
            onClick={handleLike}
            title={isAuthenticated ? (photo.user_liked ? "Убрать лайк" : "Поставить лайк") : "Войдите чтобы лайкнуть"}
          >
            <span className="photo-card__btn-icon">{photo.user_liked ? '❤️' : '🤍'}</span>
            <span>{photo.likes}</span>
          </button>
          {isOwner && (
            <button 
              className="photo-card__btn photo-card__btn--delete"
              onClick={handleDelete}
              title="Удалить фото"
            >
              <span>🗑️</span>
            </button>
          )}
        </div>
      </div>

      {isFullscreen && (
        <div className="fullscreen-overlay" onClick={() => setIsFullscreen(false)}>
          <div className="fullscreen-content" onClick={e => e.stopPropagation()}>
            <div className="fullscreen-header">
              <div className="fullscreen-header-left">
                <span className="fullscreen-header-title">
                  {photo.title}
                </span>
              </div>
              <div className="fullscreen-header-right">
                <button 
                  className="fullscreen-close"
                  onClick={() => setIsFullscreen(false)}
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="fullscreen-image-container">
              <img 
                src={photo.imageUrl || photo.image_data} 
                alt={photo.title}
                className="fullscreen-image"
              />
            </div>
            
            <div className="fullscreen-info">
              <div className="fullscreen-info-grid">
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">Название</span>
                  <span className="fullscreen-info-value">{photo.title}</span>
                </div>
                {photo.description && (
                  <div className="fullscreen-info-item">
                    <span className="fullscreen-info-label">Описание</span>
                    <span className="fullscreen-info-value">{photo.description}</span>
                  </div>
                )}
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">Автор</span>
                  <span className="fullscreen-info-value">{photo.author || 'Неизвестен'}</span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">Тип</span>
                  <span className="fullscreen-info-value">
                    {isGif ? 'GIF (анимированный)' : 'Изображение'}
                  </span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">Дата</span>
                  <span className="fullscreen-info-value">{formattedDate}</span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">Размер</span>
                  <span className="fullscreen-info-value">{imageSize}</span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">Лайки</span>
                  <span className="fullscreen-info-value">{photo.likes}</span>
                </div>
              </div>
              <div className="fullscreen-footer">
                <button 
                  className={`photo-card__btn photo-card__btn--like ${
                    !isAuthenticated ? 'photo-card__btn--disabled' : ''
                  } ${photo.user_liked ? 'photo-card__btn--liked' : ''}`}
                  onClick={handleLike}
                >
                  <span className="photo-card__btn-icon">{photo.user_liked ? '❤️' : '🤍'}</span>
                  <span>{photo.user_liked ? 'Убрать лайк' : 'Лайкнуть'}</span>
                  <span>({photo.likes})</span>
                </button>
                {isOwner && (
                  <button 
                    className="photo-card__btn photo-card__btn--delete"
                    onClick={handleDelete}
                  >
                    <span>🗑️</span>
                    <span>Удалить</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default PhotoCard