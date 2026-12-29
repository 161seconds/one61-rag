// The One61 logo is a stack of sheets; the wallpaper is that stack at landscape scale.
const sheets = [5, 4, 3, 2, 1];

export default function Wallpaper() {
  return <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="wall-sky" x2="0" y2="1"><stop stopColor="var(--sky-top)" /><stop offset="1" stopColor="var(--sky-bottom)" /></linearGradient>
      {sheets.map(n => <linearGradient key={n} id={`wall-sheet-${n}`} x2="1" y2="1"><stop stopColor={`var(--sheet-${n})`} /><stop offset="1" stopColor={`var(--sheet-${n}-end)`} /></linearGradient>)}
    </defs>
    <rect width="1600" height="1000" fill="url(#wall-sky)" />
    {sheets.map(n => {
      const y = 345 + n * 100;
      return <g key={n}>
        <rect width="1100" height="1100" rx="165" transform={`matrix(.95 .27 -.95 .27 800 ${y + 16})`} fill={`var(--sheet-${n}-end)`} />
        <rect width="1100" height="1100" rx="165" transform={`matrix(.95 .27 -.95 .27 800 ${y})`} fill={`url(#wall-sheet-${n})`} />
      </g>;
    })}
  </svg>;
}
