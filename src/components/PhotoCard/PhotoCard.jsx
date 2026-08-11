import { useState, useEffect } from 'react'
import './PhotoCard.css'

function PhotoCard({ photo, index = 0, onDelete, onLike }) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [imageSize, setImageSize] = useState('...')
  const [isGif, setIsGif] = useState(false)

  useEffect(() => {
    const imageUrl = photo.imageUrl || photo.image_data
    if (imageUrl) {
      // Проверяем, является ли файл GIF
      if (imageUrl.startsWith('data:image/gif') || 
          photo.fileType === 'image/gif' ||
          imageUrl.toLowerCase().includes('.gif')) {
        setIsGif(true)
      }

      // Получаем размер
      getImageSize(imageUrl)
    }
  }, [photo.imageUrl, photo.image_data, photo.fileType])

  const getImageSize = async (imageUrl) => {
    try {
      if (!imageUrl) {
        setImageSize('0.00MB')
        return
      }

      if (imageUrl.startsWith('data:')) {
        const base64 = imageUrl.split(',')[1]
        const sizeInBytes = (base64.length * 3) / 4
        const sizeInMB = sizeInBytes / (1024 * 1024)
        setImageSize(`${sizeInMB.toFixed(2)}MB`)
      } else {
        const response = await fetch(imageUrl, { method: 'HEAD' })
        const contentLength = response.headers.get('content-length')
        
        if (contentLength) {
          const sizeInMB = parseInt(contentLength) / (1024 * 1024)
          setImageSize(`${sizeInMB.toFixed(2)}MB`)
        } else {
          const img = new Image()
          img.src = imageUrl
          await new Promise((resolve, reject) => {
            img.onload = resolve
            img.onerror = reject
          })
          
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0)
          
          canvas.toBlob((blob) => {
            if (blob) {
              const sizeInMB = blob.size / (1024 * 1024)
              setImageSize(`${sizeInMB.toFixed(2)}MB`)
            } else {
              setImageSize('0.00MB')
            }
          })
        }
      }
    } catch (error) {
      console.error('Ошибка получения размера:', error)
      setImageSize('0.00MB')
    }
  }

  const getFormattedDate = () => {
    const dateString = photo.date || photo.created_at
    
    if (dateString) {
      const date = new Date(dateString)
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')
        return `${year}-${month}-${day}_${hours}:${minutes}:${seconds}`
      }
    }
    
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const seconds = String(now.getSeconds()).padStart(2, '0')
    return `${year}-${month}-${day}_${hours}:${minutes}:${seconds}`
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    if (window.confirm('> Confirm deletion? [y/N]')) {
      onDelete(photo.id)
    }
  }

  const handleLike = (e) => {
    e.stopPropagation()
    onLike(photo.id)
  }

  const formattedDate = getFormattedDate()

  return (
    <>
      <div className="photo-card" onClick={() => setIsFullscreen(true)}>
        <div className="photo-card__id">
          #{String(index + 1).padStart(3, '0')}
          {isGif && <span className="photo-card__gif-badge">GIF</span>}
        </div>
        <div className="photo-card__image-container">
          <img 
            src={photo.imageUrl || photo.image_data} 
            alt={photo.title}
            className={`photo-card__image ${isGif ? 'photo-card__image--gif' : ''}`}
            loading="lazy"
          />
          <div className="photo-card__overlay">
            <div className="photo-card__scanline"></div>
          </div>
        </div>
        
        <div className="photo-card__info">
          <h3 className="photo-card__title">
            <span className="photo-card__title-icon">{isGif ? '{G}' : '{}'}</span>
            {photo.title}
          </h3>
          {photo.description && (
            <p className="photo-card__description">
              <span className="photo-card__comment">// </span>
              {photo.description}
            </p>
          )}
          <div className="photo-card__meta">
            <span className="photo-card__date">
              <span className="photo-card__meta-label">created:</span> {formattedDate}
            </span>
            <span className="photo-card__size">
              <span className="photo-card__meta-label">size:</span> {imageSize}
            </span>
            {isGif && (
              <span className="photo-card__type">
                <span className="photo-card__meta-label">type:</span> GIF
              </span>
            )}
          </div>
        </div>

        <div className="photo-card__actions">
          <button 
            className="photo-card__btn photo-card__btn--like"
            onClick={handleLike}
            title="Like file"
          >
            <span className="photo-card__btn-icon">♥</span>
            <span className="photo-card__btn-label">LIKE</span>
            <span className="photo-card__btn-count">[{photo.likes}]</span>
          </button>
          <button 
            className="photo-card__btn photo-card__btn--delete"
            onClick={handleDelete}
            title="Delete file"
          >
            <span className="photo-card__btn-icon">×</span>
            <span className="photo-card__btn-label">DEL</span>
          </button>
        </div>
      </div>

      {isFullscreen && (
        <div className="fullscreen-overlay" onClick={() => setIsFullscreen(false)}>
          <div className="fullscreen-content" onClick={e => e.stopPropagation()}>
            <div className="fullscreen-header">
              <div className="fullscreen-header-left">
                <span className="fullscreen-header-icon">[□]</span>
                <span className="fullscreen-header-title">
                  {isGif ? 'gif_player.sys' : 'image_viewer.sys'} - {photo.title}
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
              <div className="fullscreen-scanline"></div>
            </div>
            
            <div className="fullscreen-info">
              <div className="fullscreen-info-grid">
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">FILE:</span>
                  <span className="fullscreen-info-value">{photo.title}</span>
                </div>
                {photo.description && (
                  <div className="fullscreen-info-item">
                    <span className="fullscreen-info-label">DESC:</span>
                    <span className="fullscreen-info-value">{photo.description}</span>
                  </div>
                )}
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">TYPE:</span>
                  <span className="fullscreen-info-value">
                    {isGif ? 'GIF (animated)' : 'IMAGE (static)'}
                  </span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">DATE:</span>
                  <span className="fullscreen-info-value">{formattedDate}</span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">SIZE:</span>
                  <span className="fullscreen-info-value">{imageSize}</span>
                </div>
                <div className="fullscreen-info-item">
                  <span className="fullscreen-info-label">LIKES:</span>
                  <span className="fullscreen-info-value">{photo.likes}</span>
                </div>
              </div>
              <div className="fullscreen-terminal">
                <span className="fullscreen-terminal-prompt">$</span>
                <span className="fullscreen-terminal-text">
                  {isGif ? 'Animation playing...' : 'Process completed successfully'}
                </span>
                <span className="fullscreen-terminal-cursor">█</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default PhotoCard