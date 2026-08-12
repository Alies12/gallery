import PhotoCard from '../PhotoCard/PhotoCard'
import './Gallery.css'

function Gallery({ photos, onDelete, onLike, currentUser }) {
  if (photos.length === 0) {
    return (
      <div className="gallery__empty">
        <div className="gallery__empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </div>
        <h3 className="gallery__empty-text">Нет фотографий</h3>
        <p className="gallery__empty-subtext">Загрузите первую фотографию</p>
      </div>
    )
  }

  return (
    <div className="gallery">
      <div className="gallery__header">
        <h2 className="gallery__header-title">Все фото</h2>
        <span className="gallery__header-count">{photos.length} фото</span>
      </div>
      <div className="gallery__grid">
        {photos.map((photo, index) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            index={index}
            onDelete={onDelete}
            onLike={onLike}
            isOwner={currentUser && photo.user_id === currentUser.id}
            isAuthenticated={!!currentUser}
          />
        ))}
      </div>
    </div>
  )
}

export default Gallery