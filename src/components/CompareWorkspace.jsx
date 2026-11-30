import { useState } from "react";
import { PLATFORMS } from "../utils/platforms";
import { calculateMetadataHealth } from "../utils/score";
import PlatformPreviews from "./PlatformPreviews";
import HealthGauge from "./HealthGauge";

export default function CompareWorkspace({
  urlA,
  setUrlA,
  dataA,
  loadingA,
  errorA,
  onFetchA,
  imgErrorA,
  setImgErrorA,

  urlB,
  setUrlB,
  dataB,
  loadingB,
  errorB,
  onFetchB,
  imgErrorB,
  setImgErrorB,
}) {
  const [syncPlatform, setSyncPlatform] = useState("twitter");

  const scoreA = dataA ? calculateMetadataHealth(dataA).score : 0;
  const scoreB = dataB ? calculateMetadataHealth(dataB).score : 0;

  return (
    <div className="compareWorkspace">
      <div className="compareWorkspaceHeader">
        <div className="compareTitleGroup">
          <div className="compareEyebrow">SIDE-BY-SIDE BENCHMARK</div>
          <h2 className="compareHeading">Compare Social Cards & Link Readiness</h2>
          <p className="compareSubtext">
            Evaluate how two different URLs compete for attention across social channels.
          </p>
        </div>

        {/* Synchronized platform picker */}
        <div className="syncPlatformBar">
          <span className="syncLabel">Synchronized Platform:</span>
          <div className="syncPills">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`syncPill ${syncPlatform === p.id ? "syncPillActive" : ""}`}
                onClick={() => setSyncPlatform(p.id)}
              >
                {p.icon}
                <span>{p.shortName}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Diff Ribbon when both URLs have data */}
      {dataA && dataB && (
        <div className="compareDiffRibbon">
          <div className="diffMetricItem">
            <span className="diffLabel">Score Winner</span>
            <span className="diffValue">
              {scoreA > scoreB
                ? "URL A leads (+ " + (scoreA - scoreB) + " pts)"
                : scoreB > scoreA
                ? "URL B leads (+ " + (scoreB - scoreA) + " pts)"
                : "Tied Score (" + scoreA + " pts)"}
            </span>
          </div>

          <div className="diffMetricItem">
            <span className="diffLabel">Visual Asset</span>
            <span className="diffValue">
              {dataA.image?.url && dataB.image?.url
                ? "Both have images"
                : dataA.image?.url
                ? "URL A only"
                : dataB.image?.url
                ? "URL B only"
                : "Neither has image"}
            </span>
          </div>

          <div className="diffMetricItem">
            <span className="diffLabel">Title Density</span>
            <span className="diffValue">
              A: {(dataA.title || "").length} chars · B: {(dataB.title || "").length} chars
            </span>
          </div>
        </div>
      )}

      {/* Side-by-Side Dual Columns */}
      <div className="compareColumnsGrid">
        {/* Column A */}
        <div className={`compareCol ${scoreA > scoreB && dataB ? "colLeader" : ""}`}>
          <div className="compareColCard">
            <div className="compareColHeader">
              <span className="colPill colPillA">URL A</span>
              {dataA && (
                <span className="colScoreChip" style={{ color: scoreA >= 85 ? "var(--success)" : "var(--warning)" }}>
                  {scoreA} / 100
                </span>
              )}
            </div>

            <div className="compareInputRow">
              <input
                type="url"
                className="instrumentInput compareInput"
                placeholder="Enter URL A (e.g. https://apple.com)..."
                value={urlA}
                onChange={(e) => setUrlA(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onFetchA()}
                disabled={loadingA}
              />
              <button
                type="button"
                className="instrumentSubmitBtn compareSubmitBtn"
                onClick={onFetchA}
                disabled={loadingA || !urlA.trim()}
              >
                {loadingA ? "..." : "Inspect"}
              </button>
            </div>

            {errorA && <p className="compareErrorText">{errorA}</p>}

            {dataA && (
              <div className="compareColResults">
                <PlatformPreviews
                  data={dataA}
                  imgError={imgErrorA}
                  setImgError={setImgErrorA}
                  activePlatform={syncPlatform}
                  setActivePlatform={setSyncPlatform}
                />
              </div>
            )}
          </div>
        </div>

        {/* Column B */}
        <div className={`compareCol ${scoreB > scoreA && dataA ? "colLeader" : ""}`}>
          <div className="compareColCard">
            <div className="compareColHeader">
              <span className="colPill colPillB">URL B</span>
              {dataB && (
                <span className="colScoreChip" style={{ color: scoreB >= 85 ? "var(--success)" : "var(--warning)" }}>
                  {scoreB} / 100
                </span>
              )}
            </div>

            <div className="compareInputRow">
              <input
                type="url"
                className="instrumentInput compareInput"
                placeholder="Enter URL B (e.g. https://google.com)..."
                value={urlB}
                onChange={(e) => setUrlB(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onFetchB()}
                disabled={loadingB}
              />
              <button
                type="button"
                className="instrumentSubmitBtn compareSubmitBtn"
                onClick={onFetchB}
                disabled={loadingB || !urlB.trim()}
              >
                {loadingB ? "..." : "Inspect"}
              </button>
            </div>

            {errorB && <p className="compareErrorText">{errorB}</p>}

            {dataB && (
              <div className="compareColResults">
                <PlatformPreviews
                  data={dataB}
                  imgError={imgErrorB}
                  setImgError={setImgErrorB}
                  activePlatform={syncPlatform}
                  setActivePlatform={setSyncPlatform}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
