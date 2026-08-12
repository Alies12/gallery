import { useState, useRef } from 'react'
import './UploadForm.css'

function UploadForm({ onUpload, user }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const [fileType, setFileType] = useState('')
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    setError('')
    setFileType('')
    
    if (file) {
      const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
      if (!validImageTypes.includes(file.type)) {
        setError('ERROR: Invalid file type (use JPG, PNG, GIF, WEBP)')
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        setError('ERROR: File too large (max 10MB)')
        return
      }

      setFileType(file.type)

      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!user) {
      setError('ERROR: Authentication required')
      return
    }

    if (!preview) {
      setError('ERROR: No file selected')
      return
    }

    if (!title.trim()) {
      setError('ERROR: Title required')
      return
    }

    onUpload({
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      imageUrl: preview,
      fileType: fileType,
      date: new Date().toISOString(),
      likes: 0
    })

    setTitle('')
    setDescription('')
    setPreview(null)
    setError('')
    setFileType('')
    setIsExpanded(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className={`upload-form ${isExpanded ? 'upload-form--expanded' : ''} ${!user ? 'upload-form--locked' : ''}`}>
      <div className="upload-form__header" onClick={() => {
        if (!user) {
          setError('ERROR: Authentication required')
          return
        }
        setIsExpanded(!isExpanded)
      }}>
        <div className="upload-form__header-left">
          <span className="upload-form__toggle">
            {!user ? '🔒' : (isExpanded ? '▼' : '▶')}
          </span>
          <span className="upload-form__title">
            {user ? 'upload.new.file' : 'upload.locked'}
          </span>
        </div>
        <div className="upload-form__header-right">
          {!user && <span className="upload-form__status">[AUTH REQUIRED]</span>}
          {user && preview && (
            <span className="upload-form__status">
              [{fileType === 'image/gif' ? 'GIF' : 'IMG'} SELECTED]
            </span>
          )}
        </div>
      </div>

      {isExpanded && user && (
        <form className="upload-form__body" onSubmit={handleSubmit}>
          <div className="upload-form__file-area">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="upload-form__file-input"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="upload-form__file-label">
              {preview ? (
                <div className="upload-form__preview-mini">
                  <img src={preview} alt="Preview" />
                  <span className="upload-form__change">[CHANGE]</span>
                </div>
              ) : (
                <div className="upload-form__dropzone">
                  <span className="upload-form__dropzone-icon">[ ]</span>
                  <span className="upload-form__dropzone-text">SELECT FILE (JPG/PNG/GIF)</span>
                </div>
              )}
            </label>
          </div>

          <div className="upload-form__fields">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="filename.jpg"
              className="upload-form__input"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="// description..."
              className="upload-form__textarea"
              rows="2"
            />
          </div>

          {error && (
            <div className="upload-form__error">
              <span className="upload-form__error-icon">!</span>
              {error}
            </div>
          )}

          <button type="submit" className="upload-form__button">
            <span className="upload-form__button-icon">↑</span>
            UPLOAD_FILE
          </button>
        </form>
      )}
    </div>
  )
}

export default UploadForm