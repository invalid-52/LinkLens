export default function ErrorState({ message, onRetry, onEdit }) {
  return (
    <div className="errorStateCard" role="alert">
      <div className="errorIconWrap">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <div className="errorContent">
        <h3 className="errorHeading">We couldn't inspect this URL</h3>
        <p className="errorDescription">
          {message || "The site may block automated preview scrapers, require an active login session, or have timed out."}
        </p>

        <div className="errorActions">
          {onRetry && (
            <button type="button" className="errorBtn errorBtnPrimary" onClick={onRetry}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
              <span>Try Again</span>
            </button>
          )}

          {onEdit && (
            <button type="button" className="errorBtn errorBtnSecondary" onClick={onEdit}>
              Edit URL
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
