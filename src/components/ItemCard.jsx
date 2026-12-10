import { CalendarIcon, CheckCircleIcon, PinIcon, SparkleIcon } from './Icons'

export default function ItemCard({
  item,
  topMatchScore = null,
  onSelect,
  onFindMatches,
  onToggleResolved,
}) {
  const isLost = item.type === 'lost'
  const isResolved = item.status === 'resolved'

  return (
    <article
      className={`item-card ${isResolved ? 'item-card-resolved' : ''}`}
      onClick={() => onSelect(item)}
    >
      <div className="item-card-top">
        <div className="badge-row">
          <span className={`type-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
            {isLost ? 'Lost' : 'Found'}
          </span>
          <span className="category-pill">{item.category}</span>
          {isResolved && <span className="resolved-pill">Resolved</span>}
        </div>

        {topMatchScore !== null && !isResolved && (
          <span className="match-chip" title="Top AI Match Confidence">
            <SparkleIcon className="icon-xs" />
            {topMatchScore}% Match
          </span>
        )}
      </div>

      {item.imageUrl && (
        <div className="item-thumb-wrap">
          <img src={item.imageUrl} alt={item.title} className="item-thumb" />
        </div>
      )}

      <div className="item-card-body">
        <h3 className="item-title">{item.title}</h3>
        <p className="item-desc">{item.description}</p>

        <div className="item-meta">
          <span className="meta-row">
            <PinIcon className="icon-xs" />
            <span>{item.location}</span>
          </span>
          <span className="meta-row">
            <CalendarIcon className="icon-xs" />
            <span>{item.date}</span>
          </span>
        </div>

        {(item.color || item.brand || (item.tags && item.tags.length > 0)) && (
          <div className="tag-list">
            {item.color && <span className="tag-chip">{item.color}</span>}
            {item.brand && <span className="tag-chip">{item.brand}</span>}
            {item.tags?.slice(0, 3).map((tag) => (
              <span key={tag} className="tag-chip muted">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className="item-card-footer"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onFindMatches(item)}
        >
          <SparkleIcon className="icon-xs" />
          AI Matches
        </button>

        <button
          type="button"
          className={`btn btn-sm ${isResolved ? 'btn-outline' : 'btn-soft-success'}`}
          onClick={() => onToggleResolved(item.id)}
        >
          <CheckCircleIcon className="icon-xs" />
          {isResolved ? 'Reopen' : 'Mark Resolved'}
        </button>
      </div>
    </article>
  )
}
