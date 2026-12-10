/** Gambar kereta sederhana untuk layar Mulai. Dekoratif: teks di sekitarnya sudah menjelaskan isi. */
export function TrainMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 96" aria-hidden className={className}>
      <rect x="0" y="84" width="240" height="6" rx="3" fill="#f59e8b" />
      <g>
        <rect x="18" y="22" width="120" height="56" rx="18" fill="#fbe3ec" stroke="#1f2433" strokeWidth="3" />
        <rect x="34" y="34" width="26" height="20" rx="6" fill="#dff0fb" stroke="#1f2433" strokeWidth="3" />
        <rect x="68" y="34" width="26" height="20" rx="6" fill="#dff0fb" stroke="#1f2433" strokeWidth="3" />
        <rect x="102" y="34" width="22" height="20" rx="6" fill="#dff0fb" stroke="#1f2433" strokeWidth="3" />
        <rect x="146" y="30" width="78" height="48" rx="16" fill="#dff0fb" stroke="#1f2433" strokeWidth="3" />
        <rect x="160" y="40" width="24" height="18" rx="6" fill="#ffffff" stroke="#1f2433" strokeWidth="3" />
        <rect x="190" y="40" width="22" height="18" rx="6" fill="#ffffff" stroke="#1f2433" strokeWidth="3" />
        <rect x="138" y="56" width="10" height="6" fill="#1f2433" />
        {[40, 78, 116, 166, 204].map((cx) => (
          <circle key={cx} cx={cx} cy="80" r="8" fill="#fdf1c7" stroke="#1f2433" strokeWidth="3" />
        ))}
      </g>
    </svg>
  )
}
