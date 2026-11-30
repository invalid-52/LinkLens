export default function LensScanner({ active = false, label = "Inspecting URL..." }) {
  if (!active) return null;

  return (
    <div className="lensScanOverlay" role="status" aria-live="polite">
      {/* Sweeping laser / scan beam */}
      <div className="lensScanBeam" />

      {/* Optical focus reticle in center */}
      <div className="lensFocusReticle">
        <div className="lensFocusCircle" />
        <div className="lensCrosshairH" />
        <div className="lensCrosshairV" />
        <div className="lensCornerMark lensCornerTL" />
        <div className="lensCornerMark lensCornerTR" />
        <div className="lensCornerMark lensCornerBL" />
        <div className="lensCornerMark lensCornerBR" />
      </div>

      <div className="lensStatusPill">
        <span className="lensPulseDot" />
        <span className="lensStatusText">{label}</span>
      </div>
    </div>
  );
}
