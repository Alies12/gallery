import { useState, useEffect } from 'react'
import './Header.css'

function Header({ totalPhotos }) {
  const [currentTime, setCurrentTime] = useState('')

  useEffect(() => {
    // Функция для обновления времени
    const updateTime = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      setCurrentTime(`${hours}:${minutes}:${seconds}`)
    }

    // Обновляем время сразу
    updateTime()

    // Обновляем время каждую секунду
    const interval = setInterval(updateTime, 1000)

    // Очищаем интервал при размонтировании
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