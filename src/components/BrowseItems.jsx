import { useMemo, useState } from 'react'
import { COLOR_OPTIONS, ITEM_CATEGORIES } from '../data/seedItems'
import { SearchIcon } from './Icons'
import ItemCard from './ItemCard'

export default function BrowseItems({
  items,
  topScoreByItemId,
  onSelectItem,
  onFindMatches,
  onToggleResolved,
  onNavigate,
}) {
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [colorFilter, setColorFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()

    const list = items.filter((item) => {
      if (typeFilter === 'lost' && item.type !== 'lost') return false
      if (typeFilter === 'found' && item.type !== 'found') return false
      if (typeFilter === 'open' && item.status === 'resolved') return false
      if (typeFilter === 'resolved' && item.status !== 'resolved') return false

      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (colorFilter !== 'all' && item.color !== colorFilter) return false

      if (!q) return true
      const haystack = [
        item.title,
        item.description,
        item.location,
        item.brand,
        item.color,
        item.category,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(q)
    })

    return list.sort((a, b) => {
      if (sortBy === 'oldest') return a.createdAt - b.createdAt
      if (sortBy === 'match') {
        return (topScoreByItemId[b.id] || 0) - (topScoreByItemId[a.id] || 0)
      }
      return b.createdAt - a.createdAt
    })
  }, [items, query, typeFilter, categoryFilter, colorFilter, sortBy, topScoreByItemId])

  function clearFilters() {
    setQuery('')
    setTypeFilter('all')
    setCategoryFilter('all')
    setColorFilter('all')
    setSortBy('newest')
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1>Browse &amp; Filter Reports</h1>
          <p>Search across {items.length} saved lost and found cases</p>
        </div>
        <div className="header-cta-group">
          <button
            type="button"
            className="btn btn-lost btn-sm"
            onClick={() => onNavigate('report-lost')}
          >
            + Report Lost
          </button>
          <button
            type="button"
            className="btn btn-found btn-sm"
            onClick={() => onNavigate('report-found')}
          >
            + Report Found
          </button>
        </div>
      </div>

      <section className="filter-panel">
        <div className="search-input-wrap">
          <SearchIcon className="icon-sm" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword, brand, location, sticker, or color..."
            aria-label="Search lost and found items"
          />
        </div>

        <div className="filter-controls">
          <div className="pill-tabs" role="group" aria-label="Filter by report type">
            {[
              { id: 'all', label: 'All' },
              { id: 'lost', label: 'Lost' },
              { id: 'found', label: 'Found' },
              { id: 'open', label: 'Open Only' },
              { id: 'resolved', label: 'Resolved' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`pill-tab ${typeFilter === tab.id ? 'active' : ''}`}
                onClick={() => setTypeFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="select-group">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              aria-label="Filter by color"
            >
              <option value="all">All Colors</option>
              {COLOR_OPTIONS.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort results"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="match">Sort: Highest AI Match</option>
            </select>
          </div>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          <h3>No matching items found</h3>
          <p>Try adjusting your search keywords or clearing active filters.</p>
          <button type="button" className="btn btn-outline" onClick={clearFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              topMatchScore={topScoreByItemId[item.id] ?? null}
              onSelect={onSelectItem}
              onFindMatches={onFindMatches}
              onToggleResolved={onToggleResolved}
            />
          ))}
        </div>
      )}
    </div>
  )
}
