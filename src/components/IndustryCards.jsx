import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INDUSTRIES } from '../data/industries.js';

const P = (d, f) => `<path d="${d}" fill="${f}" stroke="#3a2a22" stroke-width="2.5" stroke-linejoin="round"/>`;
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#3a2a22" stroke-width="2"/>`;
const TEE = (f) => P('M45 15 L20 28 L5 55 L24 65 L32 52 V145 H108 V52 L116 65 L135 55 L120 28 L95 15 Q70 40 45 15 Z', f);
const VEST = (f) => P('M45 15 L32 28 V145 H108 V28 L95 15 Q70 45 45 15 Z', f);
const APRON = (f) => P('M50 20 H90 L106 60 L112 145 H28 L34 60 Z', f) + R(50, 92, 40, 22, 'none');
const V = (f) => P('M45 15 L70 48 L95 15 Q70 28 45 15 Z', f);
const TIE = (f) => V('#fff') + P('M65 30 H75 L79 85 L70 98 L61 85 Z', f);
const DOTS = [60, 82, 104, 126].map((y) => `<circle cx="70" cy="${y}" r="3" fill="#3a2a22"/>`).join('');
const BAND = (y) => R(32, y, 76, 9, '#e8ebf0');

// Same order as INDUSTRIES: [card colour, garment drawing]
const LOOK = [
  ['#f2b600', TEE('#f5c800') + R(44, 70, 16, 16, 'none')],
  ['#1f9a82', TEE('#fff') + V('#d5f0ea') + R(44, 90, 18, 18, 'none')],
  ['#2c5aa0', TEE('#93b2e3') + TIE('#7b1018')],
  ['#8a1220', APRON('#7b1018')],
  ['#e8731a', VEST('#f5c800') + BAND(75) + BAND(112)],
  ['#5a7fc0', TEE('#aac4ee') + R(42, 68, 20, 11, '#222')],
  ['#1f8aa8', TEE('#1f8aa8') + V('#c62828')],
  ['#7a45d6', TEE('#2c5aa0') + V('#fff') + DOTS],
  ['#c62828', TEE('#d93636') + BAND(100) + BAND(116)],
  ['#4f8a2b', APRON('#7cb342')],
  ['#c2417f', VEST('#e56aa5') + V('#fff')],
  ['#5b1a6e', TEE('#2a1a3a') + TIE('#c9a227') + DOTS],
  ['#d1495b', TEE('#fff') + TIE('#222')],
  ['#546e7a', TEE('#90a4ae') + R(65, 35, 10, 110, '#546e7a')],
  ['#37474f', VEST('#ff8a3d') + BAND(60) + BAND(120)],
];

const CSS = `
.ic{position:relative;overflow:hidden;padding:56px 0 40px}
.ic-head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:0 6vw}
.ic-head h2{margin:0}
.ic-nav{display:flex;gap:10px}
.ic-nav button{width:42px;height:42px;border-radius:50%;border:1px solid #7b1018;background:transparent;color:#7b1018;cursor:pointer;font-size:18px}
.ic-row{display:flex;gap:18px;overflow-x:auto;padding:40px 6vw 30px;scrollbar-width:none;scroll-snap-type:x proximity}
.ic-item{flex:0 0 200px;scroll-snap-align:start;opacity:0;transform:translateY(60px);transition:opacity .5s,transform .6s cubic-bezier(.2,.9,.3,1.2)}
.ic-item:nth-child(even){margin-top:22px}
.ic.on .ic-item{opacity:1;transform:none}
.ic-card{position:relative;display:flex;flex-direction:column;justify-content:space-between;height:370px;box-sizing:border-box;padding:18px 16px;border-radius:22px;text-decoration:none;color:#fff;border:1px solid rgba(255,255,255,.35);background:linear-gradient(160deg,color-mix(in srgb,var(--c) 96%,transparent),color-mix(in srgb,var(--c) 78%,transparent));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 14px 30px rgba(0,0,0,.35);transition:transform .3s}
.ic-card:hover,.ic-card:focus-visible{transform:translateY(-14px) scale(1.04)}
.ic-card strong{font:700 18px/1.25 Georgia,serif;text-transform:uppercase;text-shadow:0 1px 4px rgba(0,0,0,.4)}
.ic-art{width:150px;height:150px;align-self:center;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.2)}
.ic-art svg{width:130px;overflow:visible;filter:drop-shadow(0 8px 6px rgba(0,0,0,.3))}
.ic-go{align-self:flex-end;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#7b1018}
@media(max-width:560px){.ic-item{flex-basis:160px}.ic-card{height:300px}.ic-card strong{font-size:14px}.ic-art{width:120px;height:120px}.ic-art svg{width:100px}}
@media(prefers-reduced-motion:reduce){.ic-item{opacity:1;transform:none;transition:none}}
@media(prefers-reduced-motion:no-preference){
.ic-nav{display:none}
.ic-row{display:block;position:relative;height:420px;padding:0;margin-top:30px;overflow:hidden;perspective:1600px;transform-style:flat}
.ic-item,.ic-item:nth-child(even){position:absolute;top:20px;left:calc(50% - 90px);width:180px;margin:0;backface-visibility:hidden;animation:icr 40s linear infinite}
.ic-card{height:340px;backdrop-filter:none;-webkit-backdrop-filter:none}
.ic-row:hover .ic-item,.ic-row:focus-within .ic-item{animation-play-state:paused}
@keyframes icr{from{transform:translateZ(-480px) rotateY(0deg) translateZ(480px)}to{transform:translateZ(-480px) rotateY(360deg) translateZ(480px)}}
}
@media(max-width:560px) and (prefers-reduced-motion:no-preference){
.ic-item,.ic-item:nth-child(even){left:calc(50% - 65px);width:130px}
.ic-card{height:280px}
@keyframes icr{from{transform:translateZ(-340px) rotateY(0deg) translateZ(340px)}to{transform:translateZ(-340px) rotateY(360deg) translateZ(340px)}}
}
@media(min-width:901px) and (prefers-reduced-motion:no-preference){
.ic-row{perspective:2400px}
.ic-item,.ic-item:nth-child(even){left:calc(50% - 105px);width:210px;animation-name:icg}
@keyframes icg{from{transform:translateZ(-800px) rotateY(0deg) translateZ(800px)}to{transform:translateZ(-800px) rotateY(360deg) translateZ(800px)}}
}
.ic-row{z-index:1}
.ic-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.ic-fx svg{position:absolute;left:0;bottom:4%;width:100%;height:90px}
.ic-fx path{fill:none;stroke:#c9a227;stroke-width:2;stroke-dasharray:12 10;animation:icth 1.5s linear infinite}
@keyframes icth{to{stroke-dashoffset:-44}}
.ic-fx i{position:absolute;font-style:normal;color:#c9a227;font-size:26px;animation:icfl 3s ease-in-out infinite alternate}
.ic-fx i.b{width:22px;height:22px;border-radius:50%;border:3px solid #7b1018;background:radial-gradient(circle at 35% 50%,#7b1018 2px,transparent 3px),radial-gradient(circle at 65% 50%,#7b1018 2px,transparent 3px)}
@keyframes icfl{from{transform:translateY(-10px) rotate(-20deg) scale(.8)}to{transform:translateY(14px) rotate(25deg) scale(1.15)}}
@media(prefers-reduced-motion:reduce){.ic-fx *{animation:none!important}}
.ic-tape{position:absolute;left:0;right:0;bottom:0;height:22px;background:repeating-linear-gradient(90deg,#7b1018 0 2px,transparent 2px 50px),repeating-linear-gradient(90deg,#7b1018 0 1px,transparent 1px 10px) 0 0/100% 8px no-repeat,#f2c94c;animation:ictp 2s linear infinite}
@keyframes ictp{to{background-position:50px 0,50px 0}}
.ic-hg{position:absolute;top:0;width:56px;transform-origin:50% 0;animation:ichg 2.6s ease-in-out infinite alternate}
.ic-hg:before{content:"";display:block;margin:auto;width:2px;height:34px;background:#c9a227}
.ic-hg:after{content:"";display:block;height:20px;background:#7b1018;clip-path:polygon(50% 0,100% 100%,92% 100%,50% 25%,8% 100%,0 100%)}
@keyframes ichg{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
.ic-nd{position:absolute;left:-90px;width:70px;height:3px;border-radius:3px;background:linear-gradient(90deg,#777,#ddd,#777);animation:icnd 9s linear infinite}
.ic-nd:before{content:"";position:absolute;right:100%;width:60px;border-top:2px dashed #7b1018}
@keyframes icnd{0%{left:-90px;transform:rotate(-8deg)}25%{transform:rotate(8deg)}50%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}100%{left:105%;transform:rotate(-8deg)}}
.ic-sp{position:absolute;width:34px;height:34px;border-radius:50%;border:5px solid #c9a227;background:repeating-conic-gradient(#7b1018 0 30deg,#a8323c 30deg 60deg);animation:icsp 4s linear infinite}
@keyframes icsp{to{transform:rotate(360deg)}}
@media(max-width:900px){
.ic{padding:36px 0 24px}
.ic-head h2{font-size:clamp(22px,5vw,32px)}
.ic-hg,.ic-nd{display:none}
.ic-sp{width:20px;height:20px;border-width:3px}
.ic-fx i{font-size:18px}
}
@media(max-width:560px){
.ic-card{padding:12px 10px}
.ic-card strong{font-size:12px;overflow-wrap:anywhere}
.ic-art{width:96px;height:96px}
.ic-art svg{width:80px}
.ic-fx i:nth-of-type(even){display:none}
.ic-tape{height:14px}
}
@media(max-width:360px) and (prefers-reduced-motion:no-preference){
.ic-item,.ic-item:nth-child(even){left:calc(50% - 58px);width:116px}
}
@media(min-width:1800px) and (prefers-reduced-motion:no-preference){
.ic-row{height:500px;perspective:3200px}
.ic-item,.ic-item:nth-child(even){left:calc(50% - 130px);width:260px;animation-name:icx}
.ic-card{height:420px}
@keyframes icx{from{transform:translateZ(-1100px) rotateY(0deg) translateZ(1100px)}to{transform:translateZ(-1100px) rotateY(360deg) translateZ(1100px)}}
}
.ic-art{position:relative}
.ic-art img{position:absolute;left:-8%;top:-8%;width:116%;height:116%;object-fit:contain;filter:drop-shadow(0 8px 6px rgba(0,0,0,.3))}
.ic-art img + svg{display:none}
`;

export default function IndustryCards() {
  const sec = useRef(null);
  const row = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(sec.current);
    return () => io.disconnect();
  }, []);

  const move = (d) => row.current.scrollBy({ left: d * 440, behavior: 'smooth' });

  return (
    <section ref={sec} id="industries" className={on ? 'ic on' : 'ic'}>
      <style>{CSS}</style>
      <div className="ic-fx" aria-hidden="true">
        <span className="ic-tape" />
        <span className="ic-hg" style={{ left: '52%' }} />
        <span className="ic-hg" style={{ left: '68%', animationDelay: '-1.3s' }} />
        <span className="ic-nd" style={{ top: '22%' }} />
        <span className="ic-nd" style={{ bottom: '12%', animationDelay: '-4.5s' }} />
        <span className="ic-sp" style={{ left: '2%', bottom: '14%' }} />
        <span className="ic-sp" style={{ right: '2%', top: '24%' }} />
        <svg viewBox="0 0 1200 90" preserveAspectRatio="none"><path d="M0 45 Q150 0 300 45 T600 45 T900 45 T1200 45" /></svg>
        {[[4, 30], [20, 62], [27, 24], [39, 48], [50, 20], [61, 66], [73, 34], [83, 70], [93, 28], [96, 58]].map(([x, y], k) => (
          <i key={x} className={k % 3 === 1 ? 'b' : ''} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-k * 0.7}s` }}>
            {k % 3 === 1 ? '' : k % 3 === 2 ? '\u2702\uFE0E' : '\u2726'}
          </i>
        ))}
      </div>
      <div className="ic-head">
        <h2>Fifteen industries, one supplier</h2>
        <div className="ic-nav">
          <button type="button" aria-label="Previous industries" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label="Next industries" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div ref={row} className="ic-row">
        {INDUSTRIES.map((ind, n) => {
          const [colour, art] = LOOK[n % LOOK.length];
          return (
            <div className="ic-item" key={ind.slug} style={{ animationDelay: `${(-n * 40) / INDUSTRIES.length}s` }}>
              <Link to={`/industries/${ind.slug}`} className="ic-card" style={{ '--c': colour }}>
                <strong>{ind.name}</strong>
                <span className="ic-art" aria-hidden="true">
                  <img src={`/images/industry-art/${['schools', 'healthcare', 'corporate', 'hospitality', 'industrial', 'government', 'transport', 'retail', 'sports', 'food', 'beauty', 'ceremonial', 'events', 'facilities', 'specialised'][n]}.webp`} alt="" onError={(e) => e.currentTarget.remove()} />
                  <svg viewBox="0 0 140 160" dangerouslySetInnerHTML={{ __html: art }} />
                </span>
                <span className="ic-go" aria-hidden="true">→</span>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}