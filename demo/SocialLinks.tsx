import { Glyph } from './ui';

export default function SocialLinks({ mobile = false }: { mobile?: boolean }) {
  return <div className={mobile ? 'mobile-social-links' : 'header-social-links'} role="group" aria-label="Creator social profiles">
    <a className="social-link" href="https://twitter.com/dprophecyguy" target="_blank" rel="noopener noreferrer" aria-label="Vijay Singh on X (Twitter)" title="Vijay Singh on X (Twitter)"><Glyph name="x" size={16} />{mobile && <span>X / Twitter</span>}</a>
    <a className="social-link" href="https://www.linkedin.com/in/iamvijaysingh/" target="_blank" rel="noopener noreferrer" aria-label="Vijay Singh on LinkedIn" title="Vijay Singh on LinkedIn"><Glyph name="linkedin" size={16} />{mobile && <span>LinkedIn</span>}</a>
  </div>;
}
