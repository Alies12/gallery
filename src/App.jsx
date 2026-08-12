import { useState, useEffect, useMemo } from 'react'
import Header from './components/Header/Header'
import UploadForm from './components/UploadForm/UploadForm'
import Gallery from './components/Gallery/Gallery'
import SearchBar from './components/SearchBar/SearchBar'
import AuthForm from './components/AuthForm/AuthForm'
import Profile from './components/Profile/Profile'
import Particles from './components/Particles/Particles'
import { api } from './services/api'
import './App.css'

function App() {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')
  
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [showAuth, setShowAuth] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    if (token) {
      loadUserProfile()
    }
    loadPhotos()
  }, [token])

  const loadUserProfile = async () => {
    try {
      const profile = await api.getProfile()
      setUser(profile)
    } catch (err) {
      console.error('Ошибка загрузки профиля:', err)
      logout()
    }
  }

  const loadPhotos = async () => {
    try {
      setLoading(true)
      const data = await api.getPhotos()
      setPhotos(data.map(photo => ({
        ...photo,
        imageUrl: photo.image_data,
        date: photo.created_at || new Date().toISOString(),
        author: photo.username
      })))
    } catch (err) {
      setError('Ошибка загрузки фотографий')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (username, password) => {
    try {
      const data = await api.login(username, password)
      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUser(data.user)
      setShowAuth(false)
    } catch (err) {
      throw err
    }
  }

  const handleRegister = async (username, email, password) => {
    try {
      const data = await api.register(username, email, password)
      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUser(data.user)
      setShowAuth(false)
    } catch (err) {
      throw err
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setShowProfile(false)
  }

  const updateAvatar = async (avatarUrl) => {
    try {
      const updatedUser = await api.updateAvatar(avatarUrl)
      setUser(prevUser => ({
        ...prevUser,
        avatar_url: updatedUser.avatar_url
      }))
    } catch (err) {
      console.error('Ошибка обновления аватара:', err)
      alert('Ошибка при обновлении аватара')
    }
  }

  const addPhoto = async (newPhoto) => {
    if (!user) {
      alert('Войдите, чтобы загружать фото')
      setShowAuth(true)
      return
    }
    
    try {
      const savedPhoto = await api.uploadPhoto(newPhoto)
      const photoWithDate = {
        ...savedPhoto,
        imageUrl: savedPhoto.image_data || newPhoto.imageUrl,
        date: new Date().toISOString(),
        author: user?.username
      }
      setPhotos(prevPhotos => [photoWithDate, ...prevPhotos])
      loadUserProfile()
    } catch (err) {
      console.error('Ошибка добавления фото:', err)
      alert('Ошибка при загрузке фото')
    }
  }

  const deletePhoto = async (id) => {
    if (!user) {
      alert('Войдите, чтобы удалять фото')
      setShowAuth(true)
      return
    }

    try {
      await api.deletePhoto(id)
      setPhotos(photos.filter(photo => photo.id !== id))
      loadUserProfile()
    } catch (err) {
      console.error('Ошибка удаления фото:', err)
      alert('Ошибка при удалении фото')
    }
  }

  const likePhoto = async (id) => {
    if (!user) {
      alert('Войдите, чтобы ставить лайки')
      setShowAuth(true)
      return
    }

    try {
      const updatedPhoto = await api.likePhoto(id)
      setPhotos(photos.map(photo => 
        photo.id === id 
          ? { ...photo, likes: updatedPhoto.likes, user_liked: updatedPhoto.user_liked }
          : photo
      ))
      
      if (user) {
        loadUserProfile()
      }
    } catch (err) {
      console.error('Ошибка при лайке:', err)
    }
  }

  const filteredAndSortedPhotos = useMemo(() => {
    let result = [...photos]
    
    if (searchTerm.trim()) {
      result = result.filter(photo => 
        photo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (photo.description && photo.description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }
    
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
        <Particles />
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadPhotos}>Повторить</button>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <Particles />
      
      <Header 
        totalPhotos={photos.length} 
        user={user}
        onLoginClick={() => setShowAuth(true)}
        onProfileClick={() => setShowProfile(true)}
        onLogout={logout}
      />
      
      <UploadForm onUpload={addPhoto} user={user} />
      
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
        <div className="loading">Загрузка...</div>
      ) : (
        <Gallery 
          photos={filteredAndSortedPhotos}
          onDelete={deletePhoto}
          onLike={likePhoto}
          currentUser={user}
        />
      )}

      {showAuth && (
        <AuthForm 
          onLogin={handleLogin}
          onRegister={handleRegister}
          onClose={() => setShowAuth(false)}
        />
      )}

      {showProfile && user && (
        <Profile 
          user={user}
          onClose={() => setShowProfile(false)}
          onLogout={logout}
          onUpdateAvatar={updateAvatar}
        />
      )}
    </div>
  )
}

export default App