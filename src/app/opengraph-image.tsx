import { ImageResponse } from 'next/og';

export const alt = 'Siddharth Vishwakarma — Creative Developer & Automation Builder';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#28282b',
          color: '#f0f4f1',
          padding: '64px 72px',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 20,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#a3a8a5',
            fontFamily: 'sans-serif',
          }}
        >
          <span>SV · PORTFOLIO</span>
          <span>B.SC. COMPUTER SCIENCE (THIRD YEAR)</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 88, lineHeight: 1.0, fontWeight: 400 }}>
            Siddharth Vishwakarma
          </div>
          <div
            style={{
              fontSize: 30,
              color: '#a3a8a5',
              fontFamily: 'sans-serif',
              fontWeight: 400,
            }}
          >
            Interactive 3D Web Experiences · E-Commerce · AI &amp; Workflow Automation
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(240, 244, 241, 0.2)',
            paddingTop: 24,
            fontSize: 18,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#a3a8a5',
            fontFamily: 'sans-serif',
          }}
        >
          <span>SELECTED WORK: NOIR · AAROGYA DENTAL</span>
          <span>NEXT.JS · THREE.JS · GSAP</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
