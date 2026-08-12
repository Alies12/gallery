import { useState, useEffect } from 'react'
import './Header.css'

function Header({ totalPhotos, user, onLoginClick, onProfileClick, onLogout }) {
  const [currentTime, setCurrentTime] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      setCurrentTime(`${hours}:${minutes}:${seconds}`)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="header">
      <div className="header__container">
        <div className="header__brand">
          <div className="header__logo">Г</div>
          <div className="header__title-group">
            <h1 className="header__title">Галерея</h1>
            <span className="header__subtitle">Коллекция фото</span>
          </div>
        </div>

        <div className="header__right">
          <div className="header__stats">
            <div className="header__stat">
              <span className="header__stat-value">{String(totalPhotos).padStart(2, '0')}</span>
              <span className="header__stat-label">Фото</span>
            </div>
            <div className="header__stat-divider" />
            <div className="header__stat">
              <span className="header__stat-value">{currentTime}</span>
              <span className="header__stat-label">Время</span>
            </div>
          </div>

          <div className="header__user-section">
            {user ? (
              <div className="header__user-menu" onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className="header__avatar">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.username} className="header__avatar-img" />
                  ) : (
                    <div className="header__avatar-placeholder">
                      {user.username[0].toUpperCase()}
                    </div>
                  )}
                </div>
                <span className="header__username">{user.username}</span>
                <span className="header__menu-arrow">▼</span>
              </div>
            ) : (
              <button onClick={onLoginClick} className="header__login-btn">
                Войти
              </button>
            )}

            {showUserMenu && user && (
              <>
                <div className="header__menu-overlay" onClick={() => setShowUserMenu(false)} />
                <div className="header__dropdown">
                  <div className="header__dropdown-header">
                    <div className="header__dropdown-avatar">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.username} />
                      ) : (
                        <div className="header__dropdown-avatar-placeholder">
                          {user.username[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="header__dropdown-user-info">
                      <span className="header__dropdown-username">{user.username}</span>
                      <span className="header__dropdown-email">{user.email}</span>
                    </div>
                  </div>
                  
                  <div className="header__dropdown-stats">
                    <div className="header__dropdown-stat">
                      <span className="header__dropdown-stat-value">{user.photos_count || 0}</span>
                      <span className="header__dropdown-stat-label">Фото</span>
                    </div>
                    <div className="header__dropdown-stat">
                      <span className="header__dropdown-stat-value">{user.total_likes || 0}</span>
                      <span className="header__dropdown-stat-label">Лайков</span>
                    </div>
                    <div className="header__dropdown-stat">
                      <span className="header__dropdown-stat-value">{user.given_likes || 0}</span>
                      <span className="header__dropdown-stat-label">Поставил</span>
                    </div>
                  </div>

                  <div className="header__dropdown-actions">
                    <button 
                      className="header__dropdown-btn"
                      onClick={() => {
                        setShowUserMenu(false)
                        onProfileClick()
                      }}
                    >
                      Профиль
                    </button>
                    <button 
                      className="header__dropdown-btn header__dropdown-btn--logout"
                      onClick={() => {
                        setShowUserMenu(false)
                        onLogout()
                      }}
                    >
                      Выйти
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header