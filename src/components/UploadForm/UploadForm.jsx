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
        setError('Неверный тип файла. Используйте JPG, PNG, GIF или WEBP')
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        setError('Файл слишком большой. Максимальный размер 10 МБ')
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
      setError('Войдите, чтобы загружать фото')
      return
    }

    if (!preview) {
      setError('Выберите файл')
      return
    }

    if (!title.trim()) {
      setError('Введите название')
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
          setError('Войдите, чтобы загружать фото')
          return
        }
        setIsExpanded(!isExpanded)
      }}>
        <div className="upload-form__header-left">
          <span className="upload-form__toggle">{isExpanded ? '−' : '+'}</span>
          <span className="upload-form__title">
            {user ? 'Загрузить фото' : 'Войдите для загрузки'}
          </span>
        </div>
        <div className="upload-form__header-right">
          {!user && <span className="upload-form__status">🔒</span>}
          {user && preview && (
            <span className="upload-form__status">
              {fileType === 'image/gif' ? 'GIF выбран' : 'Изображение выбрано'}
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
                  <img src={preview} alt="Предпросмотр" />
                  <span className="upload-form__change">Изменить</span>
                </div>
              ) : (
                <div className="upload-form__dropzone">
                  <span className="upload-form__dropzone-icon">📁</span>
                  <span className="upload-form__dropzone-text">Нажмите для выбора файла</span>
                </div>
              )}
            </label>
          </div>

          <div className="upload-form__fields">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название фото"
              className="upload-form__input"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Описание (необязательно)"
              className="upload-form__textarea"
              rows="2"
            />
          </div>

          {error && (
            <div className="upload-form__error">
              {error}
            </div>
          )}

          <button type="submit" className="upload-form__button">
            Загрузить фото
          </button>
        </form>
      )}
    </div>
  )
}

export default UploadForm