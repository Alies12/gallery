import PhotoCard from '../PhotoCard/PhotoCard'
import './Gallery.css'

function Gallery({ photos, onDelete, onLike, currentUser }) {
  if (photos.length === 0) {
    return (
      <div className="gallery__empty">
        <div className="gallery__empty-icon">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="4" y="4" width="56" height="56" rx="4" stroke="currentColor" strokeWidth="2"/>
            <circle cx="22" cy="22" r="6" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 48L22 32L34 44L46 28L56 42V56H8V48Z" stroke="currentColor" strokeWidth="2"/>
            <circle cx="46" cy="20" r="2" fill="currentColor"/>
          </svg>
        </div>
        <p className="gallery__empty-text">NO_DATA_FOUND</p>
        <p className="gallery__empty-subtext">Upload files to display content</p>
        <div className="gallery__empty-terminal">
          <span className="gallery__empty-prompt">$</span> 
          <span className="gallery__empty-command">ls -la /gallery/</span>
          <span className="gallery__empty-cursor">█</span>
        </div>
      </div>
    )
  }

  return (
    <div className="gallery">
      <div className="gallery__header">
        <div className="gallery__header-left">
          <span className="gallery__header-icon">[□]</span>
          <span className="gallery__header-title">explorer.exe /gallery</span>
        </div>
        <div className="gallery__header-right">
          <span className="gallery__header-count">
            {String(photos.length).padStart(3, '0')} items
          </span>
        </div>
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