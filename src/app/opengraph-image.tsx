import { ImageResponse } from 'next/og'
import { APP_HOST } from '@/lib/app-url'

export const runtime = 'edge'
export const alt = 'InvoProof — Invoice-Verified Social Proof for Professionals'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '80px',
        }}
      >
        {/* Top brand stripe */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '8px',
            background: '#0F6E56',
            display: 'flex',
          }}
        />

        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              background: '#0F6E56',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="2" width="14" height="18" rx="2" fill="white" fillOpacity="0.9" />
              <circle cx="19" cy="17" r="5" fill="#DCFCE7" stroke="#0F6E56" strokeWidth="1.5" />
              <path d="M16.5 17l2 2 3-3" stroke="#0F6E56" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="6" y1="7" x2="14" y2="7" stroke="#0F6E56" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="6" y1="11" x2="11" y2="11" stroke="#0F6E56" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontSize: '52px', fontWeight: 800, display: 'flex' }}>
            <span style={{ color: '#111827' }}>Invo</span>
            <span style={{ color: '#0F6E56' }}>Proof</span>
          </div>
        </div>

        {/* Headline */}
        <div
          style={{
            fontSize: '32px',
            fontWeight: 700,
            color: '#111827',
            textAlign: 'center',
            maxWidth: '820px',
            lineHeight: 1.35,
            marginBottom: '24px',
          }}
        >
          Invoice-Verified Social Proof for Independent Professionals
        </div>

        {/* Sub */}
        <div
          style={{
            fontSize: '20px',
            color: '#6B7280',
            textAlign: 'center',
            maxWidth: '700px',
            lineHeight: 1.5,
            marginBottom: '48px',
          }}
        >
          Send invoices · Collect verified client reviews · Auto-build your portfolio
        </div>

        {/* Pills */}
        <div style={{ display: 'flex', gap: '16px' }}>
          {['Free forever', 'No credit card', 'Instant setup'].map((label) => (
            <div
              key={label}
              style={{
                background: '#F0FDF9',
                border: '1.5px solid #DCFCE7',
                borderRadius: '100px',
                padding: '10px 22px',
                fontSize: '16px',
                fontWeight: 600,
                color: '#0F6E56',
                display: 'flex',
              }}
            >
              ✔️ {label}
            </div>
          ))}
        </div>

        {/* URL */}
        <div
          style={{
            position: 'absolute',
            bottom: '36px',
            fontSize: '16px',
            color: '#9CA3AF',
            display: 'flex',
          }}
        >
          {APP_HOST}
        </div>
      </div>
    ),
    { ...size }
  )
}
