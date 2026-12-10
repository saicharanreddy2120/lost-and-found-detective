import {
  CheckCircleIcon,
  DetectiveLogoIcon,
  PlusCircleIcon,
  SearchIcon,
  SparkleIcon,
} from './Icons'
import ItemCard from './ItemCard'

export default function Dashboard({
  items,
  matches,
  topScoreByItemId,
  onNavigate,
  onSelectItem,
  onFindMatches,
  onToggleResolved,
  onResetDemo,
}) {
  const openLost = items.filter((i) => i.type === 'lost' && i.status !== 'resolved')
  const openFound = items.filter((i) => i.type === 'found' && i.status !== 'resolved')
  const resolvedCount = items.filter((i) => i.status === 'resolved').length
  const highMatches = matches.filter((m) => m.score >= 72)

  const recentItems = [...items]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6)

  const categoryCounts = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1
    return acc
  }, {})

  const sortedCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const maxCategoryCount = sortedCategories[0]?.[1] || 1

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <DetectiveLogoIcon className="icon-xs" /> Smart Community Recovery Hub
          </span>
          <h1>Reuniting Lost Belongings with AI Detective Matching</h1>
          <p>
            Report missing or discovered items in seconds. Our client-side Detective AI
            cross-checks descriptions, synonyms, locations, colors, brands, and timelines
            to surface high-confidence matches automatically.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-lost"
              onClick={() => onNavigate('report-lost')}
            >
              <PlusCircleIcon className="icon-sm" />
              Report Lost Item
            </button>
            <button
              type="button"
              className="btn btn-found"
              onClick={() => onNavigate('report-found')}
            >
              <PlusCircleIcon className="icon-sm" />
              Report Found Item
            </button>
            <button
              type="button"
              className="btn btn-hero-ai"
              onClick={() => onNavigate('matches')}
            >
              <SparkleIcon className="icon-sm" />
              View AI Matches ({matches.length})
            </button>
          </div>
        </div>

        <div className="hero-spotlight">
          <div className="spotlight-header">
            <SparkleIcon className="icon-sm" />
            <span>Top AI Detective Lead</span>
          </div>
          {matches[0] ? (
            <div className="spotlight-card">
              <div className="spotlight-score-row">
                <span className="spotlight-score">{matches[0].score}%</span>
                <span className="confidence-pill high">{matches[0].confidence}</span>
              </div>
              <div className="spotlight-pair">
                <div>
                  <small className="text-lost">Lost</small>
                  <strong>{matches[0].lostItem.title}</strong>
                </div>
                <div className="pair-divider">↔</div>
                <div>
                  <small className="text-found">Found</small>
                  <strong>{matches[0].foundItem.title}</strong>
                </div>
              </div>
              <p className="spotlight-reason">
                {matches[0].reasons.slice(0, 2).join(' • ')}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm full-width"
                onClick={() => onNavigate('matches')}
              >
                Inspect Match Breakdown
              </button>
            </div>
          ) : (
            <div className="spotlight-card empty">
              <p>Add both lost and found items to unlock live AI match leads.</p>
            </div>
          )}
        </div>
      </section>

      <section className="stats-grid" aria-label="Dashboard statistics">
        <div className="stat-card">
          <span className="stat-label">Active Lost Reports</span>
          <strong className="stat-value text-lost">{openLost.length}</strong>
          <span className="stat-sub">Waiting to be reunited</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Found Items</span>
          <strong className="stat-value text-found">{openFound.length}</strong>
          <span className="stat-sub">Ready for owner claim</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">AI High-Confidence Leads</span>
          <strong className="stat-value text-ai">{highMatches.length}</strong>
          <span className="stat-sub">{matches.length} total leads ≥ 38%</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Cases Resolved</span>
          <strong className="stat-value text-success">{resolvedCount}</strong>
          <span className="stat-sub">
            <CheckCircleIcon className="icon-xs" /> Saved in browser storage
          </span>
        </div>
      </section>

      <section className="dashboard-split">
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h2>Category Activity</h2>
              <p>Most frequently reported item types</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('browse')}
            >
              <SearchIcon className="icon-xs" />
              Explore All
            </button>
          </div>
          {sortedCategories.length === 0 ? (
            <p className="muted-note">No items recorded yet.</p>
          ) : (
            <div className="category-bars">
              {sortedCategories.map(([cat, count]) => (
                <div key={cat} className="cat-bar-row">
                  <div className="cat-bar-labels">
                    <span>{cat}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.round((count / maxCategoryCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h2>How Detective AI Works</h2>
              <p>5 signals scored automatically on every report</p>
            </div>
          </div>
          <ul className="how-list">
            <li>
              <span className="how-dot semantic" />
              <div>
                <strong>Semantic Clues (42%)</strong>
                <p>Understands synonyms like wallet/billfold, laptop/MacBook, and cafe/coffee.</p>
              </div>
            </li>
            <li>
              <span className="how-dot category" />
              <div>
                <strong>Category Alignment (20%)</strong>
                <p>Prioritizes exact and closely related item categories.</p>
              </div>
            </li>
            <li>
              <span className="how-dot location" />
              <div>
                <strong>Location &amp; Attributes (28%)</strong>
                <p>Matches area names, colors, brands, and distinct marks.</p>
              </div>
            </li>
            <li>
              <span className="how-dot timeline" />
              <div>
                <strong>Timeline Logic (10%)</strong>
                <p>Rewards found dates shortly after the reported lost date.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <h2>Recent Lost &amp; Found Reports</h2>
            <p>Click any card to inspect full clues or run an AI Detective scan</p>
          </div>
          <div className="section-head-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onResetDemo}
            >
              Restore Demo Cases
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('browse')}
            >
              Browse All ({items.length})
            </button>
          </div>
        </div>

        {recentItems.length === 0 ? (
          <div className="empty-state">
            <p>Your LocalStorage board is currently empty.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onResetDemo}
            >
              Load Sample Detective Cases
            </button>
          </div>
        ) : (
          <div className="cards-grid">
            {recentItems.map((item) => (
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
      </section>
    </div>
  )
}
