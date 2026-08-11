import { useState, useEffect, useMemo } from 'react'
import Header from './components/Header/Header'
import UploadForm from './components/UploadForm/UploadForm'
import Gallery from './components/Gallery/Gallery'
import SearchBar from './components/SearchBar/SearchBar'
import { api } from './services/api'
import './App.css'

function App() {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('date') // date, name, size
  const [sortOrder, setSortOrder] = useState('desc') // asc, desc

  useEffect(() => {
    loadPhotos()
  }, [])

  const loadPhotos = async () => {
    try {
      setLoading(true)
      const data = await api.getPhotos()
      setPhotos(data.map(photo => ({
        ...photo,
        imageUrl: photo.image_data,
        date: photo.created_at || new Date().toISOString()
      })))
    } catch (err) {
      setError('Ошибка загрузки фотографий')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const addPhoto = async (newPhoto) => {
    try {
      const savedPhoto = await api.uploadPhoto(newPhoto)
      const photoWithDate = {
        ...savedPhoto,
        imageUrl: savedPhoto.image_data || newPhoto.imageUrl,
        date: new Date().toISOString()
      }
      setPhotos(prevPhotos => [photoWithDate, ...prevPhotos])
    } catch (err) {
      console.error('Ошибка добавления фото:', err)
      alert('Ошибка при загрузке фото')
    }
  }

  const deletePhoto = async (id) => {
    try {
      await api.deletePhoto(id)
      setPhotos(photos.filter(photo => photo.id !== id))
    } catch (err) {
      console.error('Ошибка удаления фото:', err)
      alert('Ошибка при удалении фото')
    }
  }

  const likePhoto = async (id) => {
    try {
      const updatedPhoto = await api.likePhoto(id)
      setPhotos(photos.map(photo => 
        photo.id === id 
          ? { ...photo, likes: updatedPhoto.likes }
          : photo
      ))
    } catch (err) {
      console.error('Ошибка при лайке:', err)
    }
  }

  // Фильтрация и сортировка фото
  const filteredAndSortedPhotos = useMemo(() => {
    let result = [...photos]

    // Поиск по названию
    if (searchTerm.trim()) {
      result = result.filter(photo => 
        photo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (photo.description && photo.description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Сортировка
    result.sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'name':
          comparison = a.title.localeCompare(b.title)
          break
        case 'date':
          const dateA = new Date(a.date || a.created_at)
          const dateB = new Date(b.date || b.created_at)
          comparison = dateB - dateA
          break
        case 'likes':
          comparison = (b.likes || 0) - (a.likes || 0)
          break
        default:
          comparison = 0
      }

      return sortOrder === 'asc' ? -comparison : comparison
    })

    return result
  }, [photos, searchTerm, sortBy, sortOrder])

  if (error) {
    return (
      <div className="app">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadPhotos}>Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <Header totalPhotos={photos.length} />
      <UploadForm onUpload={addPhoto} />
      <SearchBar 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortBy={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        totalResults={filteredAndSortedPhotos.length}
      />
      {loading ? (
        <div className="loading">Loading data...</div>
      ) : (
        <Gallery 
          photos={filteredAndSortedPhotos}
          onDelete={deletePhoto}
          onLike={likePhoto}
        />
      )}
    </div>
  )
}

export default App