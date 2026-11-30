import { useState } from "react";
import { calculateMetadataHealth } from "../utils/score";

export default function BulkWorkspace({
  bulkInput,
  setBulkInput,
  bulkLoading,
  bulkResults,
  onRunBulk,
  onInspectSingle,
}) {
  const [filterState, setFilterState] = useState("all"); // 'all' | 'success' | 'failed'
  const [exportCopied, setExportCopied] = useState(false);

  const lines = bulkInput
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const filteredResults = bulkResults.filter((r) => {
    if (filterState === "success") return !r.error;
    if (filterState === "failed") return Boolean(r.error);
    return true;
  });

  const successCount = bulkResults.filter((r) => !r.error).length;
  const failureCount = bulkResults.filter((r) => Boolean(r.error)).length;

  function exportCSV() {
    if (!bulkResults.length) return;
    const headers = ["URL", "Domain", "Title", "Score", "HasImage", "Status"];
    const rows = bulkResults.map((r) => {
      const score = r.data ? calculateMetadataHealth(r.data).score : 0;
      const domain = r.data?.domain || "";
      const title = (r.data?.title || "").replace(/"/g, '""');
      const hasImg = Boolean(r.data?.image?.url);
      const status = r.error ? "Failed" : "Success";
      return `"${r.url}","${domain}","${title}",${score},${hasImg},"${status}"`;
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `linklens_bulk_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function copyJsonSummary() {
    if (!bulkResults.length) return;
    try {
      const summary = bulkResults.map((r) => ({
        url: r.url,
        title: r.data?.title || null,
        score: r.data ? calculateMetadataHealth(r.data).score : null,
        image: r.data?.image?.url || null,
        error: r.error || null,
      }));
      await navigator.clipboard.writeText(JSON.stringify(summary, null, 2));
      setExportCopied(true);
      setTimeout(() => setExportCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="bulkWorkspace">
      <div className="bulkHeader">
        <div className="bulkTitleGroup">
          <div className="bulkEyebrow">BATCH PROCESSING</div>
          <h2 className="bulkHeading">Multi-URL Batch Inspector</h2>
          <p className="bulkSubtext">
            Analyze multiple URLs concurrently. Paste one URL per line to verify social readiness across your entire site or campaign.
          </p>
        </div>
      </div>

      <div className="bulkInputCard">
        <div className="bulkInputHeader">
          <label htmlFor="bulk-urls-input" className="bulkInputLabel">
            Target URLs (One per line)
          </label>
          <span className="bulkLineCount">
            {lines.length} {lines.length === 1 ? "link" : "links"} detected
          </span>
        </div>

        <textarea
          id="bulk-urls-input"
          className="bulkTextarea"
          rows={6}
          placeholder={`https://github.com\nhttps://stripe.com\nhttps://linear.app\nhttps://vercel.com`}
          value={bulkInput}
          onChange={(e) => setBulkInput(e.target.value)}
          disabled={bulkLoading}
        />

        <div className="bulkActionsBar">
          <button
            type="button"
            className="instrumentSubmitBtn bulkRunBtn"
            onClick={onRunBulk}
            disabled={bulkLoading || !lines.length}
          >
            {bulkLoading ? (
              <span className="loadingContent">
                <span className="loadingSpinner" />
                <span>Processing batch queue...</span>
              </span>
            ) : (
              <span>Inspect {lines.length} {lines.length === 1 ? "URL" : "URLs"}</span>
            )}
          </button>

          {bulkResults.length > 0 && (
            <div className="bulkExportActions">
              <button
                type="button"
                className="bulkExportBtn"
                onClick={exportCSV}
                title="Download results as CSV spreadsheet"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                className="bulkExportBtn"
                onClick={copyJsonSummary}
                title="Copy batch results as JSON payload"
              >
                {exportCopied ? "JSON Copied!" : "Copy JSON"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Workspace */}
      {bulkResults.length > 0 && (
        <div className="bulkResultsWorkspace">
          <div className="bulkResultsFiltersBar">
            <div className="filterPills">
              <button
                type="button"
                className={`filterPill ${filterState === "all" ? "filterPillActive" : ""}`}
                onClick={() => setFilterState("all")}
              >
                All ({bulkResults.length})
              </button>
              <button
                type="button"
                className={`filterPill ${filterState === "success" ? "filterPillActive" : ""}`}
                onClick={() => setFilterState("success")}
              >
                Passed ({successCount})
              </button>
              {failureCount > 0 && (
                <button
                  type="button"
                  className={`filterPill ${filterState === "failed" ? "filterPillActive" : ""}`}
                  onClick={() => setFilterState("failed")}
                >
                  Failed ({failureCount})
                </button>
              )}
            </div>
          </div>

          <div className="bulkResultsList">
            {filteredResults.map((item, idx) => {
              const score = item.data ? calculateMetadataHealth(item.data).score : 0;
              const hasImg = Boolean(item.data?.image?.url);

              return (
                <div key={idx} className={`bulkRowCard ${item.error ? "bulkRowFailed" : ""}`}>
                  <div className="bulkRowLeft">
                    {hasImg ? (
                      <div className="bulkThumbWrap">
                        <img src={item.data.image.url} alt="" className="bulkThumbImg" />
                      </div>
                    ) : (
                      <div className="bulkThumbFallback">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                        </svg>
                      </div>
                    )}

                    <div className="bulkRowInfo">
                      <div className="bulkUrlTop">
                        <span className="bulkDomainBadge">{item.data?.domain || item.url}</span>
                        {item.data && (
                          <span
                            className="bulkScoreChip"
                            style={{
                              color: score >= 85 ? "var(--success)" : score >= 60 ? "var(--warning)" : "var(--error)",
                              borderColor: score >= 85 ? "var(--success)" : score >= 60 ? "var(--warning)" : "var(--error)",
                            }}
                          >
                            {score} / 100
                          </span>
                        )}
                        {item.error && (
                          <span className="bulkFailedChip">Scraping Failed</span>
                        )}
                      </div>

                      <p className="bulkTitleText">
                        {item.data?.title || item.error || "No title found"}
                      </p>

                      <span className="bulkFullUrl">{item.url}</span>
                    </div>
                  </div>

                  <div className="bulkRowActions">
                    {item.data && onInspectSingle && (
                      <button
                        type="button"
                        className="bulkInspectBtn"
                        onClick={() => onInspectSingle(item.url, item.data)}
                        title="Open in primary Single Preview workspace"
                      >
                        <span>Inspect in Studio</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
