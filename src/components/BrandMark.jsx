export default function BrandMark({ size = "default", showTagline = false }) {
  const isCompact = size === "compact";

  return (
    <div className={`brandMark ${isCompact ? "brandMarkCompact" : ""}`}>
      <div className="brandLogoWrap" aria-hidden="true">
        <svg
          className="brandLogoSvg"
          width={isCompact ? "24" : "30"}
          height={isCompact ? "24" : "30"}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle outer scanning ring */}
          <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="3 3" />
          
          {/* Main optical aperture outer ring */}
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.75" strokeOpacity="0.8" />
          
          {/* Precision crosshair reticle marks */}
          <line x1="16" y1="1.5" x2="16" y2="4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="16" y1="27.5" x2="16" y2="30.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="1.5" y1="16" x2="4.5" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="27.5" y1="16" x2="30.5" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          
          {/* Chain / Link intertwined optical iris */}
          <path
            d="M12 12C10.5 13.5 10.5 16 12 17.5L14.5 20C16 21.5 18.5 21.5 20 20"
            stroke="url(#brandGrad1)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M20 20C21.5 18.5 21.5 16 20 14.5L17.5 12C16 10.5 13.5 10.5 12 12"
            stroke="url(#brandGrad2)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          
          {/* Core focal point dot */}
          <circle cx="16" cy="16" r="2" fill="url(#brandGrad1)" />

          <defs>
            <linearGradient id="brandGrad1" x1="10" y1="10" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" />
              <stop offset="1" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id="brandGrad2" x1="22" y1="10" x2="10" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#818cf8" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="brandTextWrap">
        <div className="brandNameRow">
          <span className="brandName">LINKLENS</span>
          <span className="brandTag">BETA</span>
        </div>
        {showTagline && (
          <span className="brandTagline">See every link before it goes live.</span>
        )}
      </div>
    </div>
  );
}
