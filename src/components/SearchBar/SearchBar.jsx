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
          <span className="search-bar__icon">⌕</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по названию или описанию..."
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
          <div className="search-bar__sort">
            <span className="search-bar__label">SORT:</span>
            <div className="search-bar__buttons">
              <button
                className={`search-bar__sort-btn ${sortBy === 'date' ? 'search-bar__sort-btn--active' : ''}`}
                onClick={() => onSortChange('date')}
              >
                DATE
              </button>
              <button
                className={`search-bar__sort-btn ${sortBy === 'name' ? 'search-bar__sort-btn--active' : ''}`}
                onClick={() => onSortChange('name')}
              >
                NAME
              </button>
              <button
                className={`search-bar__sort-btn ${sortBy === 'likes' ? 'search-bar__sort-btn--active' : ''}`}
                onClick={() => onSortChange('likes')}
              >
                LIKES
              </button>
            </div>
          </div>

          <div className="search-bar__order">
            <span className="search-bar__label">ORDER:</span>
            <button
              className={`search-bar__order-btn ${sortOrder === 'desc' ? 'search-bar__order-btn--active' : ''}`}
              onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑ ASC' : '↓ DESC'}
            </button>
          </div>

          <div className="search-bar__results">
            <span className="search-bar__label">FOUND:</span>
            <span className="search-bar__count">{String(totalResults).padStart(3, '0')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchBar