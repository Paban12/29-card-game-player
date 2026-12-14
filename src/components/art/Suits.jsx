const PATHS = {
  spade: 'M50 6C50 6 14 36 14 58C14 72 26 80 38 76C40 76 42 75 44 74C43 83 40 90 34 94L66 94C60 90 57 83 56 74C58 75 60 76 62 76C74 80 86 72 86 58C86 36 50 6 50 6Z',
  heart: 'M50 92C50 92 10 62 10 34C10 20 21 10 33 10C41 10 47 14 50 21C53 14 59 10 67 10C79 10 90 20 90 34C90 62 50 92 50 92Z',
  diamond: 'M50 5L88 50L50 95L12 50Z',
  club: 'M50 8a19 19 0 0 1 14 31a19 19 0 1 1-11 30c0 12 4 20 10 25H37c6-5 10-13 10-25a19 19 0 1 1-11-30A19 19 0 0 1 50 8Z',
};

/** Decorative suit silhouette (fill / stroke come from CSS via currentColor). */
export default function Suit({ kind = 'spade', size = 40, className = '', ...rest }) {
  return (
    <svg className={`suit suit--${kind} ${className}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <path d={PATHS[kind]} fill="currentColor" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  );
}
