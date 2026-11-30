import BrandMark from "./BrandMark";

export default function Navigation({
  mode,
  setMode,
  lightMode,
  setLightMode,
  historyCount,
  onOpenHistory,
  onReset,
}) {
  const modes = [
    { id: "single", label: "Preview" },
    { id: "compare", label: "Compare" },
    { id: "bulk", label: "Bulk" },
  ];

  return (
    <header className="topNav">
      <div className="navLeft">
        <button
          className="brandButton"
          onClick={onReset}
          title="LINKLENS Home"
          aria-label="LINKLENS Home"
        >
          <BrandMark size="compact" />
        </button>
      </div>

      <nav className="navCenter" aria-label="Inspection Modes">
        <div className="modePillsContainer">
          {modes.map((m) => {
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                className={`navModeBtn ${isActive ? "navModeBtnActive" : ""}`}
                onClick={() => setMode(m.id)}
                aria-pressed={isActive}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="navRight">
        <button
          className="navIconBtn historyToggleBtn"
          onClick={onOpenHistory}
          title="Inspection History (Esc to close)"
          aria-label="Toggle Inspection History"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          {historyCount > 0 && (
            <span className="historyBadge" aria-label={`${historyCount} history items`}>
              {historyCount}
            </span>
          )}
        </button>

        <button
          className="navIconBtn themeToggleBtn"
          onClick={() => setLightMode((prev) => !prev)}
          title={`Switch to ${lightMode ? "Dark" : "Light"} mode`}
          aria-label={`Switch to ${lightMode ? "Dark" : "Light"} mode`}
        >
          {lightMode ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
