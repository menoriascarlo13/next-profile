import {
  CORAL,
  CORAL_DARK,
  CORAL_LIGHT,
  GREEN,
  GREEN_DARK,
  GREEN_LIGHT,
  LILAC_DARK,
  MANGO,
  MANGO_DARK,
  MANGO_LIGHT,
  UBE,
  UBE_DARK,
  VIOLET,
  WHITE
} from './colors';
import { Line } from './parts';

// Things that are in more than one drawing. Each is drawn from 0,0, and `transform` puts it in its place.
type ObjectPropsType = { transform: string };

type ArmchairPropsType = ObjectPropsType & { color?: string; seat?: string; shade?: string };

export const Armchair = ({ color = CORAL, seat = CORAL_LIGHT, shade = CORAL_DARK, transform }: ArmchairPropsType) => (
  <g transform={transform}>
    <ellipse cx='50' cy='90' fill={UBE_DARK} opacity='0.18' rx='46' ry='5' />
    <rect fill={UBE_DARK} height='13' rx='2' width='6' x='17' y='76' />
    <rect fill={UBE_DARK} height='13' rx='2' width='6' x='77' y='76' />
    <path d='M17 58 V20 Q17 2 35 2 H65 Q83 2 83 20 V58 Z' fill={color} />
    <path d='M66 2 Q83 2 83 20 V58 H70 V20 Q70 6 62 2 Z' fill={shade} opacity='0.55' />
    <Line d='M38 14 V40 M50 12 V40 M62 14 V40' opacity='0.7' stroke={shade} strokeWidth='2' />
    <rect fill={shade} height='20' rx='6' width='72' x='14' y='58' />
    <rect fill={seat} height='19' rx='8' width='60' x='20' y='46' />
    <Line d='M26 51 H60' opacity='0.45' stroke={WHITE} strokeWidth='2' />
    <rect fill={color} height='42' rx='10' width='20' x='4' y='36' />
    <rect fill={color} height='42' rx='10' width='20' x='76' y='36' />
    <rect fill={seat} height='24' opacity='0.8' rx='2.5' width='5' x='8' y='40' />
  </g>
);

export const Cursor = ({ transform }: ObjectPropsType) => (
  <g transform={transform}>
    <path
      d='M0 0 V21 L5.5 16 L9.5 25 L14 23 L10 14.5 H17.5 Z'
      fill={UBE_DARK}
      stroke={WHITE}
      strokeLinejoin='round'
      strokeWidth='2'
    />
  </g>
);

type CushionPropsType = ObjectPropsType & { color?: string; shade?: string };

export const Cushion = ({ color = MANGO, shade = MANGO_DARK, transform }: CushionPropsType) => (
  <g transform={transform}>
    <path d='M4 6 Q32 12 60 4 Q54 32 60 60 Q32 54 4 60 Q10 32 4 6 Z' fill={color} />
    <path d='M60 4 Q54 32 60 60 Q32 54 4 60 Q44 48 50 6 Z' fill={shade} opacity='0.45' />
  </g>
);

type LampPropsType = ObjectPropsType & { color?: string; glow?: string; height: number; shade?: string };

export const Lamp = ({ color = MANGO, glow = MANGO_LIGHT, height, shade = MANGO_DARK, transform }: LampPropsType) => (
  <g transform={transform}>
    <ellipse cx='22' cy={height} fill={UBE_DARK} opacity='0.2' rx='17' ry='4' />
    <path d={`M8 30 H36 L52 ${height} H-8 Z`} fill={glow} opacity='0.45' />
    <rect fill={UBE} height={height - 30} width='3' x='20.5' y='28' />
    <rect fill={UBE} height='5' rx='2.5' width='28' x='8' y={height - 5} />
    <path d='M12 2 H32 L42 31 H2 Z' fill={color} />
    <path d='M27 2 H32 L42 31 H32 Z' fill={shade} opacity='0.7' />
    <rect fill={shade} height='3' rx='1.5' width='40' x='2' y='29' />
  </g>
);

export const Plant = ({ transform }: ObjectPropsType) => (
  <g transform={transform}>
    <ellipse cx='26' cy='78' fill={UBE_DARK} opacity='0.18' rx='17' ry='4' />
    <path d='M26 54 C20 34 4 34 0 18 C16 18 25 28 27 44 Z' fill={GREEN} />
    <path d='M26 54 C28 28 24 14 32 0 C42 14 36 34 29 54 Z' fill={GREEN_DARK} />
    <path d='M28 54 C32 38 42 32 54 28 C52 42 42 50 30 56 Z' fill={GREEN} />
    <Line d='M27 54 C28 32 30 18 32 8' stroke={GREEN_LIGHT} strokeWidth='1.5' />
    <path d='M11 52 H43 L38 77 H16 Z' fill={WHITE} />
    <path d='M34 52 H43 L38 77 H31 Z' fill={LILAC_DARK} />
    <rect fill={WHITE} height='7' rx='3' width='36' x='9' y='49' />
  </g>
);

type ShirtPropsType = ObjectPropsType & { color: string; shade: string };

export const Shirt = ({ color, shade, transform }: ShirtPropsType) => (
  <g transform={transform}>
    <path
      d='M30 4 C36 14 54 14 60 4 L74 9 L90 30 L76 42 L70 34 V88 Q45 94 20 88 V34 L14 42 L0 30 L16 9 Z'
      fill={color}
    />
    <path d='M60 4 L74 9 L90 30 L76 42 L70 34 V88 Q62 90 56 90 V26 Z' fill={shade} opacity='0.4' />
    <Line d='M30 5 C36 18 54 18 60 5' stroke={shade} strokeWidth='3' />
    <circle cx='45' cy='46' fill={MANGO} r='11' />
    <Line d='M38 48 Q45 36 52 48' stroke={WHITE} strokeWidth='2.5' />
  </g>
);

type VasePropsType = ObjectPropsType & { color?: string };

export const Vase = ({ color = VIOLET, transform }: VasePropsType) => (
  <g transform={transform}>
    <Line d='M20 24 C18 10 10 8 8 0 M20 24 C22 8 30 8 34 2 M20 24 V4' stroke={GREEN_DARK} strokeWidth='2' />
    <circle cx='8' cy='0' fill={CORAL} r='4.5' />
    <circle cx='34' cy='2' fill={MANGO} r='4.5' />
    <circle cx='20' cy='2' fill={WHITE} r='5' />
    <path d='M14 22 H26 V28 C38 34 36 58 26 62 H14 C4 58 2 34 14 28 Z' fill={color} />
    <path d='M23 22 H26 V28 C38 34 36 58 26 62 H22 C32 54 32 36 23 28 Z' fill={UBE_DARK} opacity='0.3' />
    <rect fill={color} height='4' rx='2' width='16' x='12' y='20' />
  </g>
);

const AWNING = [2, 17, 32, 47, 62, 77, 92, 107];

/** A furniture shop with a lamp and an armchair behind the window. */
export const Shop = ({ transform }: ObjectPropsType) => (
  <g transform={transform}>
    <ellipse cx='62' cy='122' fill={UBE_DARK} opacity='0.2' rx='66' ry='6' />
    <rect fill={UBE} height='90' rx='3' width='112' x='6' y='30' />
    <rect fill={VIOLET} height='90' opacity='0.35' rx='3' width='112' x='6' y='30' />
    <rect fill={UBE_DARK} height='22' rx='5' width='76' x='24' y='2' />
    <rect fill={UBE_DARK} height='8' width='4' x='38' y='24' />
    <rect fill={UBE_DARK} height='8' width='4' x='82' y='24' />
    <path d='M54 8 H70 L72 20 H52 Z' fill={MANGO} />
    <Line d='M57 11 V9 a5 5 0 0 1 10 0 V11' stroke={MANGO} strokeWidth='2' />
    <rect fill={MANGO_LIGHT} height='46' rx='3' width='58' x='14' y='58' />
    <rect fill={WHITE} height='46' opacity='0.35' rx='3' width='58' x='14' y='58' />
    <Lamp height={94} transform='translate(17 62) scale(0.42)' />
    <Armchair transform='translate(37 71) scale(0.33)' />
    <path d='M14 58 H34 L14 88 Z' fill={WHITE} opacity='0.35' />
    <rect fill={UBE_DARK} height='5' rx='2' width='62' x='12' y='103' />
    <rect fill={UBE_DARK} height='62' rx='3' width='30' x='80' y='58' />
    <rect fill={MANGO_LIGHT} height='34' rx='2' width='22' x='84' y='63' />
    <path d='M84 63 H98 L84 82 Z' fill={WHITE} opacity='0.5' />
    <circle cx='103' cy='102' fill={MANGO} r='2.2' />
    {AWNING.map((x, index) => (
      <path key={x} d={`M${x} 36 h15 v18 a7.5 7.5 0 0 1 -15 0 Z`} fill={index % 2 ? WHITE : MANGO} />
    ))}
    <rect fill={UBE_DARK} height='2' opacity='0.12' width='120' x='2' y='53' />
    <rect fill={UBE_DARK} height='6' rx='2' width='120' x='2' y='32' />
    <rect fill={UBE_DARK} height='5' rx='2' width='124' x='0' y='118' />
  </g>
);
