import { useState, useEffect } from "react";
import { calculateMetadataHealth } from "../utils/score";

export default function HealthGauge({ data }) {
  const health = calculateMetadataHealth(data);
  const targetScore = health.score;
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 650;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * targetScore));

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    const frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetScore]);

  // SVG circular gauge geometry
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  let strokeColor = "#10b981"; // success
  if (targetScore < 60) {
    strokeColor = "#ef4444"; // error
  } else if (targetScore < 85) {
    strokeColor = "#f59e0b"; // warning
  }

  return (
    <div className="healthGaugeCard">
      <div className="healthGaugeTop">
        <div className="gaugeSvgWrap">
          <svg className="gaugeSvg" width="88" height="88" viewBox="0 0 88 88">
            {/* Background ring */}
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="gaugeTrack"
            />
            {/* Animated progress ring */}
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 44 44)"
              className="gaugeFill"
            />
          </svg>
          <div className="gaugeInner">
            <span className="gaugeScoreNum" style={{ color: strokeColor }}>
              {animatedScore}
            </span>
            <span className="gaugeDenom">/100</span>
          </div>
        </div>

        <div className="healthSummary">
          <div className="healthRatingRow">
            <span className="healthBadge" style={{ borderColor: strokeColor, color: strokeColor }}>
              {health.rating}
            </span>
            <span className="healthCompleteness">
              {health.completeness}% completeness
            </span>
          </div>
          <h2 className="healthHeading">Metadata Health Score</h2>
          <p className="healthSubtext">
            {targetScore >= 85
              ? "Comprehensive social and open graph payload. Ready for high-impact social distribution."
              : targetScore >= 60
              ? "Good foundation, but certain fields are missing or could be optimized for richer previews."
              : "Significant metadata gaps detected. Links will render with text-only fallbacks on several networks."}
          </p>
        </div>
      </div>

      {/* Breakdown Metrics */}
      <div className="healthBreakdownGrid">
        {health.breakdown.map((item) => (
          <div key={item.key} className={`breakdownItem breakdown_${item.status}`}>
            <div className="breakdownHeader">
              <span className="breakdownLabel">{item.label}</span>
              <span className="breakdownScore">
                {item.score}/{item.max}
              </span>
            </div>
            <div className="breakdownBarTrack">
              <div
                className="breakdownBarFill"
                style={{
                  width: `${(item.score / item.max) * 100}%`,
                  backgroundColor:
                    item.status === "pass"
                      ? "var(--success)"
                      : item.status === "warn"
                      ? "var(--warning)"
                      : "var(--error)",
                }}
              />
            </div>
            <span className="breakdownNote">{item.notes}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
