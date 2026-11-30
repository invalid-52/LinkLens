import { useState, useEffect } from "react";

export default function HistoryDrawer({
  isOpen,
  onClose,
  history,
  onSelectHistory,
  onClearHistory,
  onRemoveItem,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredHistory = history.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.url || "").toLowerCase().includes(q) ||
      (item.title || "").toLowerCase().includes(q) ||
      (item.domain || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="historyOverlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Inspection History">
      <div className="historyDrawer" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="historyHeader">
          <div className="historyHeaderTitleGroup">
            <h3 className="historyTitle">Inspection Library</h3>
            <span className="historyCount">{history.length} stored {history.length === 1 ? "link" : "links"}</span>
          </div>

          <div className="historyHeaderActions">
            {history.length > 0 && (
              <button
                type="button"
                className="clearHistoryTextBtn"
                onClick={onClearHistory}
                title="Clear all saved history"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              className="closeDrawerBtn"
              onClick={onClose}
              title="Close history (Esc)"
              aria-label="Close history"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search Input */}
        {history.length > 2 && (
          <div className="historySearchRow">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              className="historySearchInput"
              placeholder="Search history by title or domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search history"
            />
          </div>
        )}

        {/* History Items List */}
        <div className="historyList">
          {history.length === 0 ? (
            <div className="historyEmptyState">
              <div className="historyEmptyIcon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <p className="historyEmptyText">No links inspected yet.</p>
              <span className="historyEmptySubtext">
                URLs you inspect will automatically be saved locally for rapid re-inspection.
              </span>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="historyEmptyState">
              <p className="historyEmptyText">No matching links found.</p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div key={item.url} className="historyItemCard">
                <button
                  type="button"
                  className="historyItemMain"
                  onClick={() => {
                    onSelectHistory(item.url);
                    onClose();
                  }}
                >
                  <div className="historyItemTop">
                    <span className="historyDomainTag">{item.domain || "website"}</span>
                    {item.score !== undefined && item.score !== null && (
                      <span
                        className="historyScoreTag"
                        style={{
                          color: item.score >= 85 ? "var(--success)" : item.score >= 60 ? "var(--warning)" : "var(--error)",
                        }}
                      >
                        {item.score} / 100
                      </span>
                    )}
                    {item.time && <span className="historyTimestamp">{item.time}</span>}
                  </div>

                  <p className="historyItemTitle">
                    {item.title || item.url}
                  </p>
                  <span className="historyItemUrl">{item.url}</span>
                </button>

                <button
                  type="button"
                  className="historyItemDeleteBtn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveItem(item.url);
                  }}
                  title="Remove from history"
                  aria-label={`Remove ${item.url} from history`}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
