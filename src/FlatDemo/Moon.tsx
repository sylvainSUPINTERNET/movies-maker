import { palette } from "./shapes";

const r = 52;

export const Moon: React.FC = () => (
  <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
    <defs>
      <clipPath id="moonClip">
        <circle r={r} />
      </clipPath>
      <mask id="moonShadow">
        <rect x={-r} y={-r} width={r * 2} height={r * 2} fill="white" />
        <circle cx={-r * 0.25} cy={-r * 0.25} r={r * 1.05} fill="black" />
      </mask>
    </defs>
    <g clipPath="url(#moonClip)">
      <circle r={r} fill={palette.moon} />
      <circle cx={-14} cy={-12} r={11} fill={palette.moonDark} />
      <circle cx={16} cy={10} r={8} fill={palette.moonDark} />
      <circle cx={-6} cy={22} r={6} fill={palette.moonDark} />
      <rect
        x={-r}
        y={-r}
        width={r * 2}
        height={r * 2}
        fill="#140c4a"
        opacity={0.45}
        mask="url(#moonShadow)"
      />
    </g>
  </svg>
);
