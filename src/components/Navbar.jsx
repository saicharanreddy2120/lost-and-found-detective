import { DetectiveLogoIcon, SparkleIcon } from './Icons'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'browse', label: 'Browse & Search' },
  { id: 'report-lost', label: 'Report Lost' },
  { id: 'report-found', label: 'Report Found' },
  { id: 'matches', label: 'AI Matches', badge: true },
]

export default function Navbar({ activePage, onNavigate, matchCount }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate('dashboard')}
        >
          <span className="brand-mark">
            <DetectiveLogoIcon className="icon-md" />
          </span>
          <span className="brand-text">
            <strong>Lost &amp; Found</strong>
            <small>Detective AI</small>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                {item.badge && <SparkleIcon className="icon-xs" />}
                <span>{item.label}</span>
                {item.badge && matchCount > 0 && (
                  <span className="nav-badge">{matchCount}</span>
                )}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
