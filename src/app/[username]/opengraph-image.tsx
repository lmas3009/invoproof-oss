import { ImageResponse } from 'next/og'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { APP_HOST } from '@/lib/app-url'

export const runtime = 'nodejs'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

interface Props {
  params: Promise<{ username: string }>
}

export default async function Image({ params }: Props) {
  const { username } = await params
  const { data: profile } = await supabaseAdmin
    .from('users')
    .select('full_name, title, bio')
    .eq('username', username)
    .single()

  const name = profile?.full_name ?? `@${username}`
  const title = profile?.title ?? 'Independent Professional'
  const bio = profile?.bio

  return new ImageResponse(
    (
      <div
        style={{
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '0',
        }}
      >
        {/* Green sidebar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '12px',
            background: '#0F6E56',
            display: 'flex',
          }}
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
            padding: '64px 80px 56px 92px',
          }}
        >
          {/* Top: branding */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                background: '#0F6E56',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="2" width="14" height="18" rx="2" fill="white" fillOpacity="0.9" />
                <circle cx="19" cy="17" r="5" fill="#DCFCE7" stroke="#0F6E56" strokeWidth="1.5" />
                <path d="M16.5 17l2 2 3-3" stroke="#0F6E56" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, display: 'flex' }}>
              <span style={{ color: '#111827' }}>Invo</span>
              <span style={{ color: '#0F6E56' }}>Proof</span>
            </div>
          </div>

          {/* Middle: profile */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ fontSize: '58px', fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
              {name}
            </div>
            <div style={{ fontSize: '28px', color: '#6B7280', fontWeight: 500 }}>
              {title}
            </div>
            {bio && (
              <div
                style={{
                  fontSize: '20px',
                  color: '#9CA3AF',
                  maxWidth: '780px',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  overflow: 'hidden',
                }}
              >
                {bio}
              </div>
            )}
          </div>

          {/* Bottom: verified badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#F0FDF9',
                border: '1.5px solid #DCFCE7',
                borderRadius: '100px',
                padding: '10px 20px',
                fontSize: '16px',
                fontWeight: 600,
                color: '#0F6E56',
              }}
            >
              ✓ Invoice-Verified Portfolio
            </div>
            <div style={{ color: '#D1D5DB', fontSize: '16px', display: 'flex' }}>
              {APP_HOST}/{username}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
