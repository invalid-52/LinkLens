export default function Footer({ onSelectMode }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="lensFooter">
      <div className="footerInner">
        <div className="footerLeft">
          <span className="footerBrand">LINKLENS</span>
          <span className="footerDivider">/</span>
          <span className="footerTagline">See every link before it goes live.</span>
        </div>

        <div className="footerCenter">
          <nav className="footerNav" aria-label="Footer Modes">
            <button type="button" className="footerNavLink" onClick={() => onSelectMode?.("single")}>
              Preview
            </button>
            <span className="footerBullet">·</span>
            <button type="button" className="footerNavLink" onClick={() => onSelectMode?.("compare")}>
              Compare
            </button>
            <span className="footerBullet">·</span>
            <button type="button" className="footerNavLink" onClick={() => onSelectMode?.("bulk")}>
              Bulk
            </button>
          </nav>
        </div>

        <div className="footerRight">
          <span className="footerSignature">
            Crafted by <strong>RHLIVERSE</strong> © {currentYear}
          </span>
        </div>
      </div>
    </footer>
  );
}
