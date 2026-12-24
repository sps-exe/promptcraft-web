/** The picture example: each class in `missing` takes away what one line of the prompt asked for. */
export default function CatSketch({ missing }) {
  return (
    <svg className={`cat ${missing.map((id) => `no-${id}`).join(' ')}`} viewBox="0 0 400 300" role="img" aria-label={missing.length ? 'A plainer drawing of a cat in space' : 'A ginger cat in a white spacesuit floating beside a round window, with Earth behind it'}>
      <rect className="space" width="400" height="300" />
      <g className="stars">{[[30, 40], [80, 110], [130, 30], [215, 25], [370, 210], [345, 255], [40, 220], [120, 270], [260, 280], [180, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" />)}</g>
      <g className="earth">
        <circle className="sea" cx="55" cy="285" r="115" />
        <path className="land" d="M15 190q30-14 48 8t-14 38-52-12zM88 222q34-10 50 18t-18 44-44-20z" />
      </g>
      <g className="sun"><circle cx="8" cy="8" r="52" /><path d="M75 28l32 10M58 58l26 22M28 76l10 32" /></g>
      <g className="window">
        <circle className="wall" cx="345" cy="110" r="92" />
        <circle className="glass" cx="345" cy="110" r="68" />
        <path className="shine" d="M305 100q8-34 38-40" />
      </g>
      <g className="animal">
        <path className="fur tail" d="M168 226q-52 22-54-26" />
        <g className="fur plain-body"><ellipse cx="205" cy="222" rx="38" ry="46" /></g>
        <g className="suit">
          <path d="M172 196q-34 6-44 32l20 12q10-18 30-20zM238 196q34-14 38-42l24 6q-4 44-54 62z" />
          <rect x="168" y="182" width="74" height="78" rx="28" />
          <path d="M174 244q-14 20-6 38h26l8-28zM236 244q14 20 6 38h-26l-8-28z" />
          <rect className="badge" x="188" y="206" width="34" height="20" rx="4" />
        </g>
        <g className="fur head">
          <path d="M160 118l4-46 32 24zM250 118l-4-46-32 24z" />
          <ellipse cx="205" cy="134" rx="52" ry="44" />
          <path className="stripe" d="M205 92v18M190 94l3 14M220 94l-3 14" />
        </g>
        <g className="face"><circle cx="186" cy="130" r="6" /><circle cx="224" cy="130" r="6" /><path d="M199 144h12l-6 7zM205 151q-8 10-16 3M205 151q8 10 16 3M160 142l-24-5M160 150l-24 5M250 142l24-5M250 150l24 5" /></g>
        <circle className="helmet" cx="205" cy="130" r="72" />
      </g>
      <rect className="shade" width="400" height="300" />
    </svg>
  );
}
