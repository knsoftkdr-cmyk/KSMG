import { useEffect, useRef, useState } from 'react';

// Opening animation: garment rack, scissors cut the thread, KSMG flips in, then zoom into the home page. Once per tab.
const KEY = 'ksmg-intro-seen';
const SPEED = 1.3;

const H = '<path d="M120 24 a6 6 0 1 1 6 6 L120 36 L66 56 M120 36 L174 56" fill="none" stroke="#6b5444" stroke-width="3" stroke-linecap="round"/>';
const SH = 'M100 40 L80 50 L55 80 L72 95 L88 82 L88 170 L152 170 L152 82 L168 95 L185 80 L160 50 L140 40 Q120 58 100 40 Z';
const SS = 'M100 40 L78 52 L64 80 L82 90 L88 78 L88 170 L152 170 L152 78 L158 90 L176 80 L162 52 L140 40 Q120 62 100 40 Z';
const P = (d, f, s = '#3a2a22') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/>`;
const L = (d, s = '#3a2a22', w = 2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
const C = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="#3a2a22"/>`;
const G = [
  ['School', P(SH, '#fff') + L('M100 40 L120 62 L140 40 M120 62 L120 168') + C(120, 85) + C(120, 110) + C(120, 135) + L('M135 100 h12 v14 h-12 z', '#7b1018')],
  ['Corporate', '<g transform="translate(-160 0)">' + P('M235 40 L325 40 L332 175 L292 175 L280 85 L268 175 L228 175 Z', '#0a1330') + L('M236 54 L326 54', '#fdf0e1') + L('M280 85 L280 60', '#fdf0e1', 1.5) + '</g>'],
  ['Hospitality', P('M100 50 L140 50 L150 80 L158 170 L82 170 L90 80 Z', '#7b1018') + P('M102 118 h36 v18 h-36 z', 'none', '#fdf0e1')],
  ['Healthcare', P(SS, '#1f9a82') + L('M100 40 L120 78 L140 40', '#0e3b28') + P('M98 112 h16 v16 h-16 z', 'none', '#fdf0e1')],
  ['Chef', P(SH, '#fff') + L('M120 56 L120 170') + L('M104 40 L120 60 L136 40') + C(108, 90) + C(108, 115) + C(108, 140) + C(132, 90) + C(132, 115) + C(132, 140)],
  ['Sports', P(SS, '#c62828') + L('M88 128 H152', '#fff', 5) + L('M88 142 H152', '#fff', 5)],
  ['Formal', P(SH, '#1a1a1a') + P('M100 40 L120 100 L140 40 L120 58 Z', '#fff', '#fff') + L('M120 100 L120 170', '#555', 1.5)],
  ['Industrial', P('M100 40 L88 52 L88 170 L152 170 L152 52 L140 40 Q120 66 100 40 Z', '#f2c500') + L('M88 100 H152', '#d8dce2', 8) + L('M88 140 H152', '#d8dce2', 8) + L('M120 62 L120 170', '#9a8000', 1.5)],
];

const CSS = `
.kr{position:fixed;inset:0;z-index:9999;background:#fff0e0;display:flex;align-items:center;justify-content:center;animation:krOut 1s cubic-bezier(.6,0,.3,1) 6s forwards}
@keyframes krOut{to{opacity:0;transform:scale(1.6);filter:blur(10px);visibility:hidden}}
.kr-in{position:relative;width:min(900px,94vw);aspect-ratio:16/9;display:flex;flex-direction:column;justify-content:space-evenly;padding:3% 4% 2%}
.kr-row{position:relative;padding-top:10px}
.kr-rail{position:absolute;top:0;left:-4%;right:-4%;height:6px;border-radius:3px;background:linear-gradient(#e3e6ec,#8b8f98);box-shadow:0 2px 4px rgba(0,0,0,.2);transform:translateX(-110%);animation:krSl .8s ease forwards}
@keyframes krSl{to{transform:none}}
.kr-rows{display:flex}
.kr-row{flex:1}
.kr-it{display:flex;justify-content:space-around}
@media (max-width:640px) and (orientation:portrait){.kr-in{aspect-ratio:3/4;width:94vw}.kr-rows{flex-direction:column}.kr-g{font-size:8px;letter-spacing:.04em}.kr-nm{font-size:52px}}
.kr-g{width:22.5%;opacity:0;transform-origin:50% 0;text-align:center;font:600 clamp(8px,1.4vw,12px) system-ui,sans-serif;color:#3a2a22;text-transform:uppercase;letter-spacing:.12em;animation:krDr .8s cubic-bezier(.3,1.4,.5,1) forwards,krSw 2.4s ease-in-out infinite alternate}
.kr-g svg{width:100%;height:auto;display:block;filter:drop-shadow(0 6px 5px rgba(60,20,10,.22))}
@keyframes krDr{from{opacity:0;transform:translateY(-140px) rotate(-30deg)}to{opacity:1;transform:none}}
@keyframes krSw{from{rotate:-3.5deg}to{rotate:3.5deg}}
.kr-nm{align-self:center;position:relative;overflow:hidden;display:flex;padding:2px 12px 8px;font:700 clamp(34px,8vw,70px)/1 Georgia,serif;color:#7b1018;letter-spacing:.1em}
.kr-nm span{display:inline-block;opacity:0;transform:rotateY(-100deg);text-shadow:1px 1px 0 #5a0b11,2px 2px 0 #4a0910,3px 4px 6px rgba(60,20,10,.35);animation:krFl .7s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes krFl{to{opacity:1;transform:none}}
.kr-sh{position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.8),transparent);animation:krShn 1s ease 5s forwards}
@keyframes krShn{to{left:120%}}
.kr-sub{align-self:center;font:600 11px system-ui,sans-serif;letter-spacing:.35em;color:#3a2a22;opacity:0;animation:krFd .5s ease 5s forwards}
@keyframes krFd{to{opacity:1}}
.kr-gsh{position:absolute;top:6%;height:55%;left:-30%;width:22%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.8),transparent);transform:skewX(-14deg);animation:krGsh 1.3s ease 3.1s forwards;pointer-events:none}
@keyframes krGsh{to{left:115%}}
.kr-sp{position:absolute;color:#c9a227;font-size:18px;opacity:0;animation:krTw 1.2s ease infinite;animation-delay:var(--d)}
@keyframes krTw{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}
.kr-pg{position:absolute;left:0;bottom:0;height:3px;width:0;background:#c9a227;animation:krPg 6s linear forwards}
@keyframes krPg{to{width:100%}}
.kr-th{position:absolute;left:8%;right:8%;top:66%;border-top:2px dashed #c9a227;animation:krThf .5s ease 2.1s backwards,krThc 1.6s linear 2.6s forwards}
@keyframes krThf{from{opacity:0}}
@keyframes krThc{to{clip-path:inset(-4px 0 -4px 100%)}}
.kr-scs{position:absolute;top:66%;left:8%;width:58px;margin:-22px 0 0 -14px;opacity:0;animation:krScm 1.6s linear 2.6s forwards;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}
@keyframes krScm{0%{opacity:1;left:8%}92%{opacity:1}100%{opacity:0;left:92%}}
.kr-b1,.kr-b2{transform-origin:0 0}
.kr-b1{animation:krS1 .2s ease-in-out 2.6s 8 alternate}
.kr-b2{animation:krS2 .2s ease-in-out 2.6s 8 alternate}
@keyframes krS1{from{transform:rotate(-16deg)}to{transform:rotate(3deg)}}
@keyframes krS2{from{transform:rotate(16deg)}to{transform:rotate(-3deg)}}
.kr-skip{position:absolute;right:20px;bottom:20px;z-index:2;background:none;border:1px solid #7b1018;color:#7b1018;border-radius:999px;padding:6px 14px;font:600 12px system-ui,sans-serif;cursor:pointer}
`;

export default function IntroLoader() {
  const [show, setShow] = useState(() => {
    try {
      if (sessionStorage.getItem(KEY)) return false;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    } catch { return false; }
    return true;
  });
  const ref = useRef(null);

  useEffect(() => {
    if (!show) return undefined;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    document.body.style.overflow = 'hidden';
    try { ref.current?.getAnimations({ subtree: true }).forEach(a => { a.playbackRate = SPEED; }); } catch { /* ignore */ }
    const t = setTimeout(() => setShow(false), (7000 / SPEED) + 100);
    return () => { clearTimeout(t); document.body.style.overflow = ''; };
  }, [show]);

  if (!show) return null;

  return (
    <div ref={ref} className="kr" role="status" aria-label="Loading KSMG Global">
      <style>{CSS}</style>
      <div className="kr-in" aria-hidden="true">
        <div className="kr-gsh" />
        <div className="kr-th" />
        <svg className="kr-scs" viewBox="-22 -14 62 28">
          <g className="kr-b1"><line x1="0" y1="0" x2="38" y2="-4" stroke="#c8ccd4" strokeWidth="4" strokeLinecap="round" /><circle cx="-12" cy="6" r="7" fill="none" stroke="#c9a227" strokeWidth="3" /></g>
          <g className="kr-b2"><line x1="0" y1="0" x2="38" y2="4" stroke="#9aa0aa" strokeWidth="4" strokeLinecap="round" /><circle cx="-12" cy="-6" r="7" fill="none" stroke="#c9a227" strokeWidth="3" /></g>
          <circle r="2.5" fill="#3a2a22" />
        </svg>
               <div className="kr-rows">
          {[G.slice(0, 4), G.slice(4)].map((grp, r) => (
            <div className="kr-row" key={r}>
              <div className="kr-rail" />
              <div className="kr-it">
                {grp.map((g, k) => {
                  const i = r * 4 + k;
                  return (
                    <div key={g[0]} className="kr-g" style={{ animationDelay: `${0.9 + i * 0.22}s, ${2.8 + i * 0.2}s` }}>
                      <svg viewBox="50 14 140 166" dangerouslySetInnerHTML={{ __html: H + g[1] }} />
                      {g[0]}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="kr-nm">
          {'KSMG'.split('').map((c, i) => <span key={i} style={{ animationDelay: `${3.4 + i * 0.15}s` }}>{c}</span>)}
          <div className="kr-sh" />
        </div>
        <div className="kr-sub">GLOBAL UNIFORMS</div>
        <span className="kr-sp" style={{ left: '30%', bottom: '22%', '--d': '4.2s' }}>✦</span>
        <span className="kr-sp" style={{ left: '46%', bottom: '6%', '--d': '4.6s' }}>✦</span>
        <span className="kr-sp" style={{ left: '63%', bottom: '24%', '--d': '4.4s' }}>✦</span>
        <span className="kr-sp" style={{ left: '70%', bottom: '10%', '--d': '5s' }}>✦</span>
        <div className="kr-pg" />
      </div>
      <button type="button" className="kr-skip" onClick={() => setShow(false)}>Skip</button>
    </div>
  );
}