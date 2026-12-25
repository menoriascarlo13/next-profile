import getTiming from '@/tools/getTiming';

import { CORAL, GREEN, LILAC, LILAC_DARK, LINEN, MANGO, MANGO_LIGHT, UBE, UBE_DARK, VIOLET, WHITE } from './colors';
import { Cushion } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

// The threads of the linen, down and across
const WEAVE = [
  'M13.6 10.5 Q21 48 13.6 88.5',
  'M7.5 16.4 Q48 23.7 88.5 13.6',
  'M21.3 11.6 Q27 48 21.3 87.3',
  'M8.7 23.7 Q48 29.5 87.3 21.3',
  'M28.9 12.3 Q33 48 28.9 86.4',
  'M9.6 31.1 Q48 35.2 86.4 28.9',
  'M36.5 12.8 Q39 48 36.5 85.8',
  'M10.2 38.5 Q48 40.9 85.8 36.5',
  'M44.2 12.8 Q45 48 44.2 85.5',
  'M10.5 45.8 Q48 46.6 85.5 44.2',
  'M51.8 12.6 Q51 48 51.8 85.5',
  'M10.5 53.2 Q48 52.4 85.5 51.8',
  'M59.5 12 Q57 48 59.5 85.8',
  'M10.2 60.5 Q48 58.1 85.8 59.5',
  'M67.1 11 Q63 48 67.1 86.4',
  'M9.6 67.9 Q48 63.8 86.4 67.1',
  'M74.7 9.7 Q69 48 74.7 87.3',
  'M8.7 75.3 Q48 69.5 87.3 74.7',
  'M82.4 8 Q75 48 82.4 88.5',
  'M7.5 82.6 Q48 75.3 88.5 82.4'
];

/** The message is typed, then the field is filled in and the cushion turns to linen. */
const ClaudeShopify = ({
  label = 'A chat message, set material to linen, filling in the material field of a product'
}: DrawingPropsType) => (
  <Scene background={MANGO} label={label}>
    <circle cx='40' cy='230' fill={MANGO_LIGHT} opacity='0.7' r='110' />
    <rect fill={UBE_DARK} height='152' opacity='0.22' rx='10' width='254' x='97' y='79' />
    <rect fill={WHITE} height='152' rx='10' width='254' x='92' y='72' />
    <rect fill={LILAC} height='124' rx='7' width='104' x='106' y='86' />
    <rect fill={LILAC_DARK} height='30' rx='7' width='104' x='106' y='180' />
    <ellipse cx='158' cy='184' fill={UBE_DARK} opacity='0.18' rx='46' ry='6' />
    <g transform='translate(110 90)'>
      <Cushion color={VIOLET} shade={UBE_DARK} transform='translate(0 0) scale(1.5)' />
    </g>
    <g className='show' style={getTiming({ delay: 1.3 })}>
      <g transform='translate(110 90)'>
        <Cushion color={LINEN} shade='#B8935A' transform='translate(0 0) scale(1.5)' />
        {WEAVE.map((d) => (
          <Line key={d} d={d} opacity='0.55' stroke={WHITE} strokeWidth='1.4' />
        ))}
      </g>
    </g>
    <text fill={VIOLET} fontSize='12' fontWeight='700' x='224' y='100'>
      Material
    </text>
    <rect fill={WHITE} height='32' rx='6' stroke={UBE} strokeWidth='2.5' width='110' x='222' y='108' />
    <g className='show' style={getTiming({ delay: 1.2 })}>
      <rect fill={LINEN} height='18' rx='4' width='18' x='229' y='115' />
      <Line d='M233 116 V132 M238 116 V132 M243 116 V132 M230 120 H246 M230 126 H246' stroke={WHITE} strokeWidth='1' />
    </g>
    <text
      className='type'
      fill={UBE}
      fontSize='15'
      fontWeight='700'
      style={getTiming({ delay: 1.2, duration: 0.4 })}
      x='254'
      y='130'
    >
      Linen
    </text>
    <circle className='pop' cx='332' cy='108' fill={GREEN} r='12' style={getTiming({ delay: 1.6 })} />
    <Line
      className='draw'
      d='M326.5 108 L330.6 112.1 L337.5 103.9'
      stroke={WHITE}
      strokeWidth='3'
      style={getTiming({ delay: 1.8, duration: 0.25, length: 30 })}
    />
    <text fill={VIOLET} fontSize='12' fontWeight='700' x='224' y='163'>
      Color
    </text>
    <circle cx='232' cy='180' fill={LINEN} r='8.5' />
    <circle cx='255' cy='180' fill={VIOLET} r='8.5' />
    <circle cx='278' cy='180' fill={CORAL} r='8.5' />
    <circle cx='301' cy='180' fill={GREEN} r='8.5' />
    <circle cx='232' cy='180' fill='none' r='12' stroke={UBE} strokeWidth='2.5' />
    <rect fill={LILAC_DARK} height='7' rx='3.5' width='70' x='224' y='201' />
    <rect fill={UBE_DARK} height='44' opacity='0.2' rx='14' transform='translate(4 6)' width='222' x='16' y='24' />
    <path d='M32 62 L26 80 L52 62 Z' fill={UBE} />
    <rect fill={UBE} height='44' rx='12' width='222' x='16' y='20' />
    <circle cx='40' cy='42' fill={MANGO} r='13' />
    <path d='M40 33 Q41 41 49 42 Q41 43 40 51 Q39 43 31 42 Q39 41 40 33 Z' fill={UBE} />
    <text
      className='type'
      fill={WHITE}
      fontSize='16'
      fontWeight='700'
      style={getTiming({ delay: 0.1, duration: 0.9 })}
      x='62'
      y='48'
    >
      Set material to linen
    </text>
  </Scene>
);

export default ClaudeShopify;
