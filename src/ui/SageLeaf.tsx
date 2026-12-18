export function SageLeaf({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path
        d="M32 50c0 0-14-11-14-22 0-8 6.2-13 14-8 7.8-5 14 0 14 8 0 11-14 22-14 22Z"
        stroke="#5F6F52"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M32 46V22" stroke="#5F6F52" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 36c-4-1.5-8-5-9.5-9" stroke="#8A9A7B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 31c3.5-1.2 7-4.2 8.4-7.6" stroke="#8A9A7B" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
