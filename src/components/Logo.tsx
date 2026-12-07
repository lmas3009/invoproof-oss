interface LogoMarkProps {
  size?: number
}

export function LogoMark({ size = 32 }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Invoice document */}
      <rect x="2" y="1" width="20" height="27" rx="3" fill="#0F6E56" />
      {/* Document lines (invoice items) */}
      <rect x="6" y="8" width="12" height="1.5" rx="0.75" fill="white" fillOpacity="0.65" />
      <rect x="6" y="12" width="9" height="1.5" rx="0.75" fill="white" fillOpacity="0.65" />
      <rect x="6" y="16" width="11" height="1.5" rx="0.75" fill="white" fillOpacity="0.65" />
      <rect x="6" y="20" width="7" height="1.5" rx="0.75" fill="white" fillOpacity="0.65" />
      {/* Verified badge */}
      <circle cx="23" cy="25" r="7.5" fill="white" />
      <circle cx="23" cy="25" r="6.5" fill="#1D9E75" />
      {/* Checkmark */}
      <path
        d="M19.5 25L22 27.5L27 22"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: { icon: 20, text: 'text-sm' },
  md: { icon: 26, text: 'text-base' },
  lg: { icon: 32, text: 'text-xl' },
}

export function Logo({ size = 'md', className = '' }: LogoProps) {
  const { icon, text } = sizeMap[size]
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={icon} />
      <span className={`font-bold tracking-tight leading-none ${text}`}>
        <span style={{ color: '#0f172a' }}>Invo</span>
        <span style={{ color: '#0F6E56' }}>Proof</span>
      </span>
    </span>
  )
}
