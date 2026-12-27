// Dev-only bench for registry shaders; not part of the site build.
import {createRoot} from 'react-dom/client';
import {DitherShader} from '../registry/default/dither-shader';
import {DitherOrb} from '../registry/default/dither-orb';
import {DitherEclipse} from '../registry/default/dither-eclipse';
import {EclipseWindow} from '../registry/default/eclipse-window';
import {DitherMoonWater} from '../registry/default/dither-moon-water';
import {palettes, type PaletteName} from '../registry/default/dither-palettes';

// ?nogl simulates a browser without WebGL2 (M-8).
const getContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
  if (type === 'webgl2' && location.search.includes('nogl')) return null;
  return getContext.call(this, type, options);
} as typeof getContext;

const ICON_RAMP = 'float tone(vec2 uv,float t){return .12+.8*(.35*uv.x+.65*uv.y);}';
const names = Object.keys(palettes) as PaletteName[];
const headline = (palette: PaletteName, size: number) =>
  <h1 style={{margin: 0, color: palettes[palette][4], font: `500 ${size}px/1.02 "Iowan Old Style", "Palatino", Georgia, serif`, letterSpacing: '-.02em'}}>Low<br/>light</h1>;

function Bench() {
  return <>
    <div className="cell"><span>Runtime · icon ramp, default ink palette</span>
      <div id="ramp"><DitherShader source={ICON_RAMP} animate={false} style={{width: 384, height: 256}}/></div></div>
    <div className="cell"><span>Moon water · frames (t of 16s) and live</span>
      <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'start'}}>
        {[0, 2, 4, 6].map(t => <div key={t} className="cell"><span>{t}s</span>
          <div id={`moon-${t}`}><DitherMoonWater animate={false} still={t} style={{width: 210, height: 270}}/></div></div>)}
        <div className="cell"><span>live</span><div id="moon-live"><DitherMoonWater style={{width: 350, height: 450}}/></div></div>
      </div></div>
    <div style={{display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'start'}}>
      <div className="cell"><span>Eclipse Window · poster, still</span><div id="poster-still"><EclipseWindow style={{width: 432}}/></div></div>
      <div className="cell"><span>Eclipse Window · live</span><div id="poster-live"><EclipseWindow live style={{width: 432}}/></div></div>
      <div className="cell"><span>Eclipse Window · 320 mobile</span><div id="poster-mobile"><EclipseWindow style={{width: 320}}/></div></div>
    </div>
    <div className="cell"><span>Eclipse · storyboard frames (t of 40s)</span>
      <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
        {[0, 12, 14.6, 17, 19, 20, 21.4, 26].map(t => <div key={t} className="cell"><span>{t}s</span>
          <div id={`eclipse-${t}`}><DitherEclipse time={t} style={{width: 288, height: 162}}/></div></div>)}
      </div></div>
    <div className="cell"><span>Eclipse · live loop, 16:9</span>
      <div id="eclipse-live"><DitherEclipse style={{width: 960, height: 540}}/></div></div>
    {names.slice(0, 1).map(name => <div className="cell" key={name}><span>Orb · {name} · 16:9 hero</span>
      <div id={`hero-${name}`}><DitherOrb palette={name} style={{width: 960, height: 540, padding: 56, boxSizing: 'border-box'}}>{headline(name, 72)}</DitherOrb></div></div>)}
    <div className="row" style={{display: 'flex', gap: 24, flexWrap: 'wrap'}}>
      <div className="cell"><span>Orb · tide · 4:5 poster</span>
        <div id="poster"><DitherOrb palette="tide" center={[.56, .62]} radius={.4} style={{width: 432, height: 540, padding: 40, boxSizing: 'border-box'}}>{headline('tide', 56)}</DitherOrb></div></div>
      <div className="cell"><span>Orb · iris · 1:1 card</span>
        <div id="card"><DitherOrb palette="iris" center={[.6, .62]} radius={.36} style={{width: 400, height: 400}}/></div></div>
      <div className="cell"><span>Orb · ash · 375 mobile</span>
        <div id="mobile"><DitherOrb palette="ash" center={[.62, .64]} radius={.38} style={{width: 343, height: 420, padding: 24, boxSizing: 'border-box'}}>{headline('ash', 44)}</DitherOrb></div></div>
    </div>
  </>;
}
createRoot(document.getElementById('root')!).render(<Bench/>);
