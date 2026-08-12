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
      <div className="header__terminal">
        <div className="header__terminal-bar">
          <span className="header__dot header__dot--red"></span>
          <span className="header__dot header__dot--yellow"></span>
          <span className="header__dot header__dot--green"></span>
          <span className="header__terminal-title">gallery.sys</span>
          
          {/* Блок пользователя справа */}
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
                  <span className="header__online-dot"></span>
                </div>
                <span className="header__username">{user.username}</span>
                <span className="header__menu-arrow">▼</span>
              </div>
            ) : (
              <button onClick={onLoginClick} className="header__login-btn">
                [ LOGIN ]
              </button>
            )}

            {/* Выпадающее меню */}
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
                      <span className="header__dropdown-stat-label">Photos</span>
                    </div>
                    <div className="header__dropdown-stat">
                      <span className="header__dropdown-stat-value">{user.total_likes || 0}</span>
                      <span className="header__dropdown-stat-label">Likes</span>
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
                      PROFILE
                    </button>
                    <button 
                      className="header__dropdown-btn header__dropdown-btn--logout"
                      onClick={() => {
                        setShowUserMenu(false)
                        onLogout()
                      }}
                    >
                      LOGOUT
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        
        <div className="header__content">
          <h1 className="header__title">
            <span className="header__prompt">root@cyber:~$</span> ./photo_gallery
          </h1>
          
          <div className="header__stats">
            <div className="header__stat">
              <span className="header__stat-label">STATUS:</span>
              <span className="header__stat-value header__stat-value--online">ONLINE</span>
            </div>
            {totalPhotos > 0 && (
              <div className="header__stat">
                <span className="header__stat-label">FILES:</span>
                <span className="header__stat-value">{String(totalPhotos).padStart(3, '0')}</span>
              </div>
            )}
            <div className="header__stat">
              <span className="header__stat-label">TIME:</span>
              <span className="header__stat-value">{currentTime}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header