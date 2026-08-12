import { useState, useRef, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import './Profile.css'

function Profile({ user, onClose, onLogout, onUpdateAvatar }) {
  const [uploading, setUploading] = useState(false)
  const [imageSrc, setImageSrc] = useState(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [showCropper, setShowCropper] = useState(false)
  const fileInputRef = useRef(null)

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File too large (max 5MB)')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setImageSrc(reader.result)
      setShowCropper(true)
    }
    reader.readAsDataURL(file)
  }

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const createCroppedImage = async () => {
    if (!imageSrc || !croppedAreaPixels) return

    const canvas = document.createElement('canvas')
    const image = new Image()
    image.src = imageSrc

    await new Promise((resolve) => {
      image.onload = resolve
    })

    canvas.width = croppedAreaPixels.width
    canvas.height = croppedAreaPixels.height
    const ctx = canvas.getContext('2d')

    ctx.drawImage(
      image,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    )

    return canvas.toDataURL('image/jpeg', 0.9)
  }

  const handleSaveCropped = async () => {
    setUploading(true)
    try {
      const croppedImage = await createCroppedImage()
      if (croppedImage && onUpdateAvatar) {
        await onUpdateAvatar(croppedImage)
        setShowCropper(false)
        setImageSrc(null)
      }
    } catch (err) {
      console.error('Ошибка сохранения аватара:', err)
      alert('Ошибка при сохранении аватара')
    } finally {
      setUploading(false)
    }
  }

  const handleCancelCrop = () => {
    setShowCropper(false)
    setImageSrc(null)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="profile-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={e => e.stopPropagation()}>
        <div className="profile__header">
          <span className="profile__title">user_profile.sys</span>
          <button className="profile__close" onClick={onClose}>×</button>
        </div>

        <div className="profile__body">
          <div className="profile__avatar-section">
            <div className="profile__avatar" onClick={handleAvatarClick}>
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.username} className="profile__avatar-img" />
              ) : (
                <div className="profile__avatar-placeholder">
                  {user.username[0].toUpperCase()}
                </div>
              )}
              <div className="profile__avatar-overlay">
                <span className="profile__avatar-change">EDIT</span>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
            {uploading && <p className="profile__uploading">Processing...</p>}
          </div>

          <h2 className="profile__username">{user.username}</h2>
          <p className="profile__email">{user.email}</p>

          <div className="profile__stats">
            <div className="profile__stat">
              <span className="profile__stat-value">{user.photos_count || 0}</span>
              <span className="profile__stat-label">Photos uploaded</span>
            </div>
            <div className="profile__stat">
              <span className="profile__stat-value">{user.total_likes || 0}</span>
              <span className="profile__stat-label">Total likes received</span>
            </div>
            <div className="profile__stat">
              <span className="profile__stat-value">{user.given_likes || 0}</span>
              <span className="profile__stat-label">Likes given</span>
            </div>
          </div>
          
          <div className="profile__info">
            <div className="profile__info-row">
              <span className="profile__info-label">Member since:</span>
              <span className="profile__info-value">{formatDate(user.created_at)}</span>
            </div>
          </div>

          <button className="profile__logout" onClick={onLogout}>
            LOGOUT.exe
          </button>
        </div>
      </div>

      {/* Модальное окно для обрезки аватара */}
      {showCropper && (
        <div className="cropper-overlay" onClick={e => e.stopPropagation()}>
          <div className="cropper-modal">
            <div className="cropper__header">
              <span className="cropper__title">crop_avatar.exe</span>
              <button className="cropper__close" onClick={handleCancelCrop}>×</button>
            </div>

            <div className="cropper__body">
              <div className="cropper__container">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={true}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  objectFit="contain"
                />
              </div>

              <div className="cropper__controls">
                <div className="cropper__control">
                  <span className="cropper__control-label">ZOOM</span>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="cropper__slider"
                  />
                  <span className="cropper__control-value">{zoom.toFixed(1)}x</span>
                </div>
              </div>

              <div className="cropper__info">
                <span className="cropper__info-text">
                  Use mouse wheel to zoom, drag to position
                </span>
              </div>

              <div className="cropper__actions">
                <button 
                  className="cropper__btn cropper__btn--cancel"
                  onClick={handleCancelCrop}
                >
                  CANCEL
                </button>
                <button 
                  className="cropper__btn cropper__btn--save"
                  onClick={handleSaveCropped}
                  disabled={uploading}
                >
                  {uploading ? 'SAVING...' : 'SAVE'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile