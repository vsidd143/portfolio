import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};

export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#28282b',
          color: '#f0f4f1',
          fontSize: 15,
          fontFamily: 'Georgia, serif',
          letterSpacing: '0.02em',
          border: '1px solid rgba(240, 244, 241, 0.25)',
          borderRadius: 4,
        }}
      >
        SV
      </div>
    ),
    { ...size }
  );
}
