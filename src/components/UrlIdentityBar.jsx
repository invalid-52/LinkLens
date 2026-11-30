import { useState } from "react";

export default function UrlIdentityBar({ data, onNewScan }) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [shared, setShared] = useState(false);

  if (!data) return null;

  const resolvedUrl = data.url || data.inputUrl || "";
  const domain = data.domain || "website";
  const publisher = data.publisher || data.author || domain;
  const favicon = data.favicon;

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {}
  }

  async function handleShareAnalysis() {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `LINKLENS Analysis: ${data.title || domain}`,
          text: `Inspect live link preview and social metadata for ${resolvedUrl}`,
          url: shareUrl,
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {}
  }

  return (
    <div className="urlIdentityCard">
      <div className="urlIdentityTopRow">
        <div className="urlIdentityBrandInfo">
          <div className="urlFaviconWrap">
            {favicon ? (
              <img
                src={favicon}
                alt=""
                className="urlFaviconImg"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div className="urlFaviconFallback">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </div>
            )}
          </div>

          <span className="urlDomainBadge">{domain}</span>

          {publisher && publisher !== domain && (
            <span className="urlPublisherBadge">{publisher}</span>
          )}

          <span className="urlStatusLiveBadge">
            <span className="urlStatusLiveDot" />
            Inspected
          </span>
        </div>

        <div className="urlIdentityActions">
          <button
            type="button"
            className="identityActionBtn"
            onClick={handleCopyUrl}
            title="Copy URL"
            aria-label="Copy URL"
          >
            {copiedUrl ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Copied</span>
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="identityActionBtn shareAnalysisBtn"
            onClick={handleShareAnalysis}
            title="Share this report or copy shareable link"
            aria-label="Share this analysis report"
          >
            {shared ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Shared</span>
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>Share</span>
              </>
            )}
          </button>

          {onNewScan && (
            <button
              type="button"
              className="identityActionBtn newScanBtn"
              onClick={onNewScan}
              title="Inspect another URL"
              aria-label="Inspect another URL"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>New</span>
            </button>
          )}
        </div>
      </div>

      <div className="urlIdentityBottomRow">
        <a
          href={resolvedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="urlCanonicalLink"
          title={`Open target URL in new tab: ${resolvedUrl}`}
        >
          <span className="urlTextTruncated">{resolvedUrl}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
      </div>
    </div>
  );
}
