import { useMemo, useState } from 'react'
import { findAllMatches, findMatchesForItem } from '../utils/aiMatcher'
import { CalendarIcon, CheckCircleIcon, PinIcon, SparkleIcon } from './Icons'

export default function MatchResults({
  items,
  selectedFocusItemId,
  onSelectFocusItemId,
  onSelectItem,
  onResolvePair,
}) {
  const [minScore, setMinScore] = useState(38)

  const openItems = useMemo(
    () => items.filter((item) => item.status !== 'resolved'),
    [items],
  )

  const focusItem = useMemo(
    () => items.find((item) => item.id === selectedFocusItemId) || null,
    [items, selectedFocusItemId],
  )

  const displayedMatches = useMemo(() => {
    if (focusItem) {
      return findMatchesForItem(focusItem, items, minScore)
    }
    return findAllMatches(items, minScore)
  }, [focusItem, items, minScore])

  return (
    <div className="page-stack">
      <section className="ai-lab-header">
        <div>
          <span className="hero-eyebrow dark">
            <SparkleIcon className="icon-xs" /> AI Detective Match Engine
          </span>
          <h1>Smart Lost &amp; Found Match Results</h1>
          <p>
            Every pair is scored from 0–100% using semantic keyword expansion,
            category alignment, location overlap, brand/color attributes, and date timeline.
          </p>
        </div>

        <div className="ai-controls-card">
          <div className="control-field">
            <label htmlFor="focusItemSelect">Inspect Matches For</label>
            <select
              id="focusItemSelect"
              value={selectedFocusItemId}
              onChange={(e) => onSelectFocusItemId(e.target.value)}
            >
              <option value="">All Open Lost &amp; Found Pairs</option>
              {openItems.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.type.toUpperCase()}] {item.title}
                </option>
              ))}
            </select>
          </div>

          <div className="control-field">
            <label htmlFor="minScoreRange">
              Minimum Match Confidence: <strong>{minScore}%</strong>
            </label>
            <input
              id="minScoreRange"
              type="range"
              min="20"
              max="85"
              step="5"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
            />
          </div>
        </div>
      </section>

      {focusItem && (
        <div className="focus-banner">
          <div>
            <strong>Focused Scan:</strong>{' '}
            <span className={`type-badge ${focusItem.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
              {focusItem.type === 'lost' ? 'Lost' : 'Found'}
            </span>{' '}
            {focusItem.title}
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onSelectFocusItemId('')}
          >
            Show All Pairs
          </button>
        </div>
      )}

      {displayedMatches.length === 0 ? (
        <div className="empty-state">
          <SparkleIcon className="icon-md" />
          <h3>No matches meet the {minScore}% threshold</h3>
          <p>
            Try lowering the minimum match slider or adding more descriptive clues to your reports.
          </p>
          {minScore > 25 && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setMinScore(25)}
            >
              Lower Threshold to 25%
            </button>
          )}
        </div>
      ) : (
        <div className="match-list">
          {displayedMatches.map((match) => {
            const tierClass =
              match.score >= 72 ? 'high' : match.score >= 48 ? 'medium' : 'low'

            return (
              <article key={match.id} className="match-pair-card">
                <div className="match-pair-top">
                  <div className="match-score-cluster">
                    <div className={`score-ring ${tierClass}`}>
                      <span>{match.score}%</span>
                    </div>
                    <div>
                      <span className={`confidence-pill ${tierClass}`}>
                        {match.confidence}
                      </span>
                      <p className="match-reasons-line">
                        {match.reasons.join(' • ')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-soft-success btn-sm"
                    onClick={() =>
                      onResolvePair(match.lostItem.id, match.foundItem.id)
                    }
                  >
                    <CheckCircleIcon className="icon-xs" />
                    Confirm Reunion &amp; Resolve
                  </button>
                </div>

                <div className="pair-columns">
                  <div
                    className="pair-item-box lost"
                    onClick={() => onSelectItem(match.lostItem)}
                  >
                    <div className="pair-box-head">
                      <span className="type-badge badge-lost">Lost</span>
                      <span className="category-pill">{match.lostItem.category}</span>
                    </div>
                    <h3>{match.lostItem.title}</h3>
                    <p>{match.lostItem.description}</p>
                    <div className="pair-meta">
                      <span>
                        <PinIcon className="icon-xs" /> {match.lostItem.location}
                      </span>
                      <span>
                        <CalendarIcon className="icon-xs" /> {match.lostItem.date}
                      </span>
                    </div>
                    <div className="pair-contact">
                      Contact: <strong>{match.lostItem.contactName}</strong> ({match.lostItem.contactInfo})
                    </div>
                  </div>

                  <div className="pair-bridge" aria-hidden="true">
                    <span>AI</span>
                  </div>

                  <div
                    className="pair-item-box found"
                    onClick={() => onSelectItem(match.foundItem)}
                  >
                    <div className="pair-box-head">
                      <span className="type-badge badge-found">Found</span>
                      <span className="category-pill">{match.foundItem.category}</span>
                    </div>
                    <h3>{match.foundItem.title}</h3>
                    <p>{match.foundItem.description}</p>
                    <div className="pair-meta">
                      <span>
                        <PinIcon className="icon-xs" /> {match.foundItem.location}
                      </span>
                      <span>
                        <CalendarIcon className="icon-xs" /> {match.foundItem.date}
                      </span>
                    </div>
                    <div className="pair-contact">
                      Contact: <strong>{match.foundItem.contactName}</strong> ({match.foundItem.contactInfo})
                    </div>
                  </div>
                </div>

                <div className="signal-breakdown">
                  {[
                    { label: 'Semantic Clues', val: match.breakdown.semantic },
                    { label: 'Category', val: match.breakdown.category },
                    { label: 'Location', val: match.breakdown.location },
                    { label: 'Color & Brand', val: match.breakdown.attributes },
                    { label: 'Timeline', val: match.breakdown.timeline },
                  ].map((signal) => (
                    <div key={signal.label} className="signal-item">
                      <div className="signal-head">
                        <span>{signal.label}</span>
                        <strong>{signal.val}%</strong>
                      </div>
                      <div className="signal-track">
                        <div
                          className={`signal-fill ${tierClass}`}
                          style={{ width: `${signal.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
