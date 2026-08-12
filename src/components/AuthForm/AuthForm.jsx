import { useState } from 'react'
import './AuthForm.css'

function AuthForm({ onLogin, onRegister, onClose }) {
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        await onLogin(username, password)
      } else {
        if (!email) {
          setError('Email обязателен')
          setLoading(false)
          return
        }
        await onRegister(username, email, password)
      }
    } catch (err) {
      setError(err.message || 'Ошибка авторизации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <div className="auth-modal__header">
          <span className="auth-modal__title">
            {isLogin ? 'login.sys' : 'register.sys'}
          </span>
          <button className="auth-modal__close" onClick={onClose}>×</button>
        </div>

        <form className="auth-modal__body" onSubmit={handleSubmit}>
          <div className="auth-modal__field">
            <label className="auth-modal__label">USERNAME:</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="auth-modal__input"
              placeholder="username"
              required
            />
          </div>

          {!isLogin && (
            <div className="auth-modal__field">
              <label className="auth-modal__label">EMAIL:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="auth-modal__input"
                placeholder="email@example.com"
                required
              />
            </div>
          )}

          <div className="auth-modal__field">
            <label className="auth-modal__label">PASSWORD:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-modal__input"
              placeholder="********"
              required
              minLength="6"
            />
          </div>

          {error && (
            <div className="auth-modal__error">! {error}</div>
          )}

          <button 
            type="submit" 
            className="auth-modal__submit"
            disabled={loading}
          >
            {loading ? 'PROCESSING...' : (isLogin ? 'LOGIN' : 'REGISTER')}
          </button>

          <div className="auth-modal__switch">
            <button 
              type="button"
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
              }}
            >
              {isLogin ? '> Create account' : '> Already have account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AuthForm