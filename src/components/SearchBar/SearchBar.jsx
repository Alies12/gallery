import './SearchBar.css'

function SearchBar({ 
  searchTerm, 
  onSearchChange, 
  sortBy, 
  onSortChange, 
  sortOrder, 
  onSortOrderChange,
  totalResults 
}) {
  return (
    <div className="search-bar">
      <div className="search-bar__container">
        <div className="search-bar__search">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск фото..."
            className="search-bar__input"
          />
          {searchTerm && (
            <button 
              className="search-bar__clear"
              onClick={() => onSearchChange('')}
            >
              ×
            </button>
          )}
        </div>

        <div className="search-bar__controls">
          <div className="search-bar__buttons">
            <button
              className={`search-bar__sort-btn ${sortBy === 'date' ? 'search-bar__sort-btn--active' : ''}`}
              onClick={() => onSortChange('date')}
            >
              Дата
            </button>
            <button
              className={`search-bar__sort-btn ${sortBy === 'name' ? 'search-bar__sort-btn--active' : ''}`}
              onClick={() => onSortChange('name')}
            >
              Имя
            </button>
            <button
              className={`search-bar__sort-btn ${sortBy === 'likes' ? 'search-bar__sort-btn--active' : ''}`}
              onClick={() => onSortChange('likes')}
            >
              Лайки
            </button>
          </div>

          <button
            className="search-bar__order-btn"
            onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? '↑ Возр' : '↓ Убыв'}
          </button>

          <span className="search-bar__count">Найдено: {totalResults}</span>
        </div>
      </div>
    </div>
  )
}

export default SearchBar