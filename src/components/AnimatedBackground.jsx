export default function AnimatedBackground() {
  return (
    <div className="bgContainer" aria-hidden="true">
      {/* Layer 1: Deep graphite base is handled by body / --bg */}

      {/* Layer 2: Atmosphere - slow drifting luminous light fields */}
      <div className="bgAtmosphere">
        <div className="bgOrb bgOrb1" />
        <div className="bgOrb bgOrb2" />
        <div className="bgOrb bgOrb3" />
      </div>

      {/* Layer 3: Technical Information Texture - faint grid & optical lens reticles */}
      <div className="bgTexture">
        <div className="bgGrid" />
        <div className="bgApertureRings">
          <div className="bgRing bgRingOuter" />
          <div className="bgRing bgRingInner" />
        </div>
        <div className="bgCrosshairs" />
      </div>
    </div>
  );
}
