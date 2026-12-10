import {
  CalendarIcon,
  CheckCircleIcon,
  CloseIcon,
  PinIcon,
  SparkleIcon,
  TrashIcon,
} from './Icons'

export default function ItemDetailModal({
  item,
  matches = [],
  onClose,
  onToggleResolved,
  onDelete,
  onInspectMatches,
}) {
  if (!item) return null

  const isLost = item.type === 'lost'
  const isResolved = item.status === 'resolved'

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="badge-row">
            <span className={`type-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
              {isLost ? 'Lost Item' : 'Found Item'}
            </span>
            <span className="category-pill">{item.category}</span>
            {isResolved && <span className="resolved-pill">Resolved</span>}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <div className="modal-body">
          {item.imageUrl && (
            <div className="modal-image-wrap">
              <img src={item.imageUrl} alt={item.title} className="modal-image" />
            </div>
          )}

          <h2 className="modal-title">{item.title}</h2>
          <p className="modal-desc">{item.description}</p>

          <div className="detail-grid">
            <div className="detail-box">
              <span className="detail-label">Location</span>
              <span className="detail-value">
                <PinIcon className="icon-xs" /> {item.location}
              </span>
            </div>
            <div className="detail-box">
              <span className="detail-label">Date {isLost ? 'Lost' : 'Found'}</span>
              <span className="detail-value">
                <CalendarIcon className="icon-xs" /> {item.date}
              </span>
            </div>
            <div className="detail-box">
              <span className="detail-label">Color</span>
              <span className="detail-value">{item.color || 'Not specified'}</span>
            </div>
            <div className="detail-box">
              <span className="detail-label">Brand / Make</span>
              <span className="detail-value">{item.brand || 'Not specified'}</span>
            </div>
            <div className="detail-box">
              <span className="detail-label">Reported By</span>
              <span className="detail-value">{item.contactName}</span>
            </div>
            <div className="detail-box">
              <span className="detail-label">Contact Info</span>
              <span className="detail-value">{item.contactInfo}</span>
            </div>
          </div>

          {item.tags && item.tags.length > 0 && (
            <div className="tag-list modal-tags">
              {item.tags.map((tag) => (
                <span key={tag} className="tag-chip muted">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="modal-matches-preview">
            <div className="modal-matches-head">
              <h4>
                <SparkleIcon className="icon-xs" /> AI Detective Leads ({matches.length})
              </h4>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onInspectMatches(item)}
              >
                Open in AI Match Lab
              </button>
            </div>
            {matches.length === 0 ? (
              <p className="muted-note">
                No strong opposite-side matches above 30% yet. Try checking again as new reports arrive.
              </p>
            ) : (
              <div className="mini-match-list">
                {matches.slice(0, 3).map((m) => {
                  const other = item.type === 'lost' ? m.foundItem : m.lostItem
                  return (
                    <div key={m.id} className="mini-match-row">
                      <div>
                        <strong>{other.title}</strong>
                        <p>{other.location}</p>
                      </div>
                      <span className="score-pill">{m.score}%</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={() => onDelete(item.id)}
          >
            <TrashIcon className="icon-xs" />
            Delete Report
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onToggleResolved(item.id)}
          >
            <CheckCircleIcon className="icon-xs" />
            {isResolved ? 'Reopen Case' : 'Mark as Resolved'}
          </button>
        </div>
      </div>
    </div>
  )
}
