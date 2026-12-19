import { memo, type CSSProperties } from 'react'

// Fixed star map: stable between renders, and the glass snapshots the same sky every time.
const STARS: [number, number, number][] = [
  [96, 112, 1.2], [182, 54, 0.8], [264, 162, 1], [338, 92, 1.4], [455, 48, 0.8],
  [548, 138, 1], [668, 76, 1.2], [752, 32, 0.8], [842, 122, 1.1], [934, 62, 0.9],
  [1048, 154, 1.3], [1142, 68, 0.8], [1250, 112, 1], [1338, 42, 1.2], [1444, 126, 0.9],
  [1522, 76, 1.4], [56, 268, 0.9], [148, 354, 1.2], [232, 248, 0.7], [320, 386, 1.1],
  [406, 276, 0.8], [512, 332, 1.3], [602, 214, 0.9], [706, 388, 0.7], [798, 282, 1.1],
  [894, 348, 1.2], [988, 238, 0.8], [1090, 392, 1], [1194, 268, 1.3], [1282, 344, 0.7],
  [1378, 232, 1.1], [1482, 362, 0.9], [1560, 256, 1.2], [74, 512, 1], [164, 592, 0.8],
  [250, 486, 1.3], [346, 624, 0.9], [438, 540, 0.8], [536, 672, 1.2], [626, 468, 0.7],
  [728, 578, 1], [824, 696, 0.9], [920, 516, 1.3], [1016, 626, 0.8], [1112, 482, 1.1],
  [1208, 604, 0.9], [1302, 520, 1.2], [1404, 662, 0.8], [1500, 548, 1], [1568, 624, 0.8],
  [88, 758, 1.2], [178, 812, 0.7], [268, 734, 1], [364, 846, 0.9], [462, 772, 1.3],
  [558, 848, 0.8], [656, 738, 1.1], [748, 862, 0.7], [846, 788, 1.2], [944, 852, 0.8],
  [1042, 754, 1], [1138, 842, 1.3], [1232, 768, 0.8], [1328, 858, 0.9], [1424, 786, 1.1],
  [1516, 844, 0.7], [1548, 472, 0.8], [612, 98, 0.7], [1190, 164, 0.9],
]

export const Backdrop = memo(function Backdrop() {
  return (
    <div className="game-backdrop" aria-hidden="true">
      <div className="game-backdrop__grid" />
      <div className="game-orb game-orb--a" />
      <div className="game-orb game-orb--b" />
      <div className="game-orb game-orb--c" />
      <div className="game-orb game-orb--warm" />
      <div className="game-orb game-orb--core" />

      <svg className="game-backdrop__map" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g className="game-orbit-lines" fill="none">
          <circle cx="800" cy="450" r="232" />
          <circle cx="800" cy="450" r="356" />
          <circle cx="800" cy="450" r="498" />
          <circle cx="800" cy="450" r="674" />
          <ellipse cx="800" cy="450" rx="588" ry="214" />
          <path d="M 218 450 H 1382" />
          <path d="M 800 62 V 838" />
        </g>
        <g className="game-orbit-beads">
          <circle cx="1022" cy="158" r="3.2" />
          <circle cx="436" cy="698" r="2.6" />
          <circle cx="1152" cy="586" r="2.4" />
          <circle cx="332" cy="300" r="2.2" />
        </g>
        <g className="game-stars">
          {STARS.map(([x, y, r], index) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={r}
              className={index % 4 === 0 ? 'game-star game-star--pulse' : 'game-star'}
              style={{ '--star-delay': `${(index % 11) * -0.7}s` } as CSSProperties}
            />
          ))}
        </g>
      </svg>
    </div>
  )
})