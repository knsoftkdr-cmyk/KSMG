// Recognitions and certifications, shown under the About us section.
const CERTS = [
  { src: '/images/certificates/dpiit-startup-india.png', alt: 'DPIIT recognised startup, Startup India', label: 'DPIIT recognised startup' },
  { src: '/images/certificates/msme-zed.png', alt: 'MSME ZED Certification, Zero Defect Zero Effect', label: 'MSME ZED certification' },
  { src: '/images/certificates/iso-9001-2015.png', alt: 'ISO 9001:2015 certified company', label: 'ISO 9001:2015 certified' },
];

export default function Certificates() {
  return (
    <section className="wrap certs" aria-labelledby="certs-h">
      <span className="eyebrow">Recognitions</span>
      <h2 id="certs-h">Certified and recognised</h2>
      <ul className="certs-grid">
        {CERTS.map(c => (
          <li key={c.src}>
            <img src={c.src} alt={c.alt} loading="lazy" onError={e => { e.currentTarget.closest('li').style.display = 'none'; }} />
            <span>{c.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
