import { calculateMetadataHealth } from "../utils/score";

export default function LinkDiagnostics({ data }) {
  if (!data) return null;

  const health = calculateMetadataHealth(data);
  const title = (data.title || "").trim();
  const desc = (data.description || "").trim();
  const hasImage = Boolean(data.image?.url);
  const isHttps = (data.url || data.inputUrl || "").startsWith("https://");

  return (
    <div className="diagnosticsWorkspace">
      {/* Overview Cards */}
      <div className="diagStatsGrid">
        <div className="diagStatCard">
          <span className="diagStatLabel">Metadata Completeness</span>
          <div className="diagStatValRow">
            <span className="diagStatValue">{health.completeness}%</span>
            <span className={`diagStatPill ${health.completeness >= 80 ? "pillSuccess" : "pillWarning"}`}>
              {health.completeness >= 80 ? "Complete" : "Partial"}
            </span>
          </div>
          <p className="diagStatSub">Percentage of standard core metadata fields detected.</p>
        </div>

        <div className="diagStatCard">
          <span className="diagStatLabel">Social Readiness</span>
          <div className="diagStatValRow">
            <span className="diagStatValue">{hasImage && title ? "Ready" : "Basic"}</span>
            <span className={`diagStatPill ${hasImage && title ? "pillSuccess" : "pillError"}`}>
              {hasImage && title ? "High Engagement" : "Text Fallback"}
            </span>
          </div>
          <p className="diagStatSub">Capable of rendering rich cards on X, LinkedIn & Facebook.</p>
        </div>

        <div className="diagStatCard">
          <span className="diagStatLabel">Image Asset Readiness</span>
          <div className="diagStatValRow">
            <span className="diagStatValue">{hasImage ? "Detected" : "None"}</span>
            <span className={`diagStatPill ${hasImage ? "pillSuccess" : "pillWarning"}`}>
              {hasImage ? "1.91:1 Preferred" : "Action Needed"}
            </span>
          </div>
          <p className="diagStatSub">
            {hasImage ? "Preview image URL present and accessible." : "No social preview graphic found."}
          </p>
        </div>

        <div className="diagStatCard">
          <span className="diagStatLabel">Protocol Security</span>
          <div className="diagStatValRow">
            <span className="diagStatValue">{isHttps ? "SSL Active" : "Insecure"}</span>
            <span className={`diagStatPill ${isHttps ? "pillSuccess" : "pillWarning"}`}>
              {isHttps ? "HTTPS" : "HTTP"}
            </span>
          </div>
          <p className="diagStatSub">Platform bot crawlers prefer secure HTTPS destinations.</p>
        </div>
      </div>

      {/* Actionable Recommendations List */}
      <div className="diagRecommendationsCard">
        <div className="diagRecHeader">
          <h3 className="diagRecTitle">Diagnostic Checklist & Actionable Findings</h3>
          <span className="diagRecSubtitle">Verified against extracted Open Graph and Twitter Card tags</span>
        </div>

        <div className="diagFindingsList">
          {health.diagnostics.map((diag, i) => (
            <div key={i} className={`diagFindingItem diagStatus_${diag.status}`}>
              <div className="findingIconWrap">
                {diag.status === "pass" ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                )}
              </div>

              <div className="findingContent">
                <div className="findingCategoryRow">
                  <span className="findingCategory">{diag.category}</span>
                  <span className={`findingBadge badge_${diag.status}`}>
                    {diag.status === "pass" ? "Passed" : "Recommendation"}
                  </span>
                </div>
                <h4 className="findingTitle">{diag.title}</h4>
                <p className="findingText">{diag.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
