/* A placeholder landing page over the scene, for judging a hero background
   behind real content at real size. Placeholder copy only; colours come from
   the palette's light stops, like template text. */
export function PagePreview({colors}: {colors: readonly string[]}) {
  const ink = colors[4], soft = colors[3], ground = colors[0];
  return <div className="pp-page" style={{color: ink}} aria-hidden="true">
    <nav className="pp-nav">
      <span className="pp-logo">Your product</span>
      <span className="pp-links"><span>Product</span><span>Docs</span><span>Pricing</span></span>
      <span className="pp-signin" style={{borderColor: soft}}>Sign in</span>
    </nav>
    <div className="pp-hero">
      <span className="pp-eyebrow" style={{color: soft}}>New release</span>
      <h2 className="pp-title">Your headline goes here</h2>
      <p className="pp-lede" style={{color: soft}}>A sentence about what it does, set at the size a real hero uses.</p>
      <span className="pp-actions">
        <span className="pp-primary" style={{background: ink, color: ground}}>Get started</span>
        <span className="pp-secondary" style={{borderColor: soft}}>Learn more</span>
      </span>
    </div>
  </div>;
}
