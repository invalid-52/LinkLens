import { useState, useEffect } from "react";
import { SAMPLE_URLS } from "../utils/constants";

export default function HeroSection({
  url,
  setUrl,
  onAnalyze,
  loading,
  error,
  inputRef,
  hasResults,
}) {
  const [canPaste, setCanPaste] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState("Inspecting URL...");

  // Microcopy progression during loading
  useEffect(() => {
    if (!loading) {
      setLoadingPhase("Inspecting URL...");
      return;
    }
    const t1 = setTimeout(() => setLoadingPhase("Reading metadata..."), 600);
    const t2 = setTimeout(() => setLoadingPhase("Building previews..."), 1300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  // Check if clipboard API is supported
  useEffect(() => {
    if (navigator?.clipboard?.readText) {
      setCanPaste(true);
    }
  }, []);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text.trim());
        inputRef.current?.focus();
      }
    } catch {
      // Fallback: user can manually paste
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !loading && url.trim()) {
      onAnalyze();
    }
  }

  return (
    <section className={`heroSection ${hasResults ? "heroSectionCompact" : ""}`}>
      <div className="heroCopy">
        <div className="heroEyebrow">
          <span className="heroEyebrowPulse" />
          <span className="heroEyebrowText">DIGITAL LINK INSPECTION INSTRUMENT</span>
        </div>
        
        <h1 className="heroTitle">
          <span className="heroTitleGrad">LINKLENS</span>
        </h1>
        
        <p className="heroTagline">
          See every link before it goes live.
        </p>
        
        {!hasResults && (
          <p className="heroDesc">
            Analyze any URL and instantly preview how it will appear across the platforms people actually use.
            Inspect open graph tags, social cards, health metrics, and visual asset readiness.
          </p>
        )}
      </div>

      {/* Central Instrument Input */}
      <div className="instrumentContainer">
        <div className={`instrumentWrapper ${loading ? "instrumentLoading" : ""}`}>
          <div className="instrumentLensIcon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <circle cx="11" cy="11" r="3" strokeOpacity="0.5" />
            </svg>
          </div>

          <input
            ref={inputRef}
            type="url"
            className="instrumentInput"
            placeholder="Paste a URL to inspect its preview (e.g. https://github.com)..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            aria-label="Paste a URL to inspect its preview"
          />

          <div className="instrumentActions">
            {url && (
              <button
                type="button"
                className="instrumentSubBtn clearSubBtn"
                onClick={() => {
                  setUrl("");
                  inputRef.current?.focus();
                }}
                title="Clear input"
                aria-label="Clear input"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}

            {!url && canPaste && (
              <button
                type="button"
                className="instrumentSubBtn pasteSubBtn"
                onClick={handlePaste}
                title="Paste from clipboard"
                aria-label="Paste from clipboard"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                </svg>
                <span className="pasteLabel">Paste</span>
              </button>
            )}

            <span className="instrumentKbdBadge" title="Keyboard Shortcut: Command or Control + K">
              ⌘K
            </span>

            <button
              type="button"
              className="instrumentSubmitBtn"
              onClick={onAnalyze}
              disabled={loading || !url.trim()}
              aria-label="Analyze URL"
            >
              {loading ? (
                <span className="loadingContent">
                  <span className="loadingSpinner" aria-hidden="true" />
                  <span className="loadingText">{loadingPhase}</span>
                </span>
              ) : (
                <span className="submitContent">
                  <span>Inspect Link</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="instrumentError" role="alert">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Quick Sample Links for instant testing */}
        {!hasResults && !loading && (
          <div className="samplePillsRow">
            <span className="samplePillsLabel">Try sample:</span>
            <div className="samplePills">
              {SAMPLE_URLS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  className="samplePill"
                  onClick={() => {
                    setUrl(sample.url);
                    setTimeout(() => onAnalyze(sample.url), 50);
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
