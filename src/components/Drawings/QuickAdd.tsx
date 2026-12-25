import getTiming from '@/tools/getTiming';

import {
  CORAL,
  CORAL_DARK,
  CREAM,
  GREEN,
  LILAC,
  LILAC_DARK,
  MANGO,
  MANGO_DARK,
  MANGO_LIGHT,
  UBE,
  UBE_DARK,
  VIOLET,
  WHITE
} from './colors';
import { Cushion, Shirt, Vase } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

/** The panel slides up, M gets selected, Add to cart is pressed, and the bag counts one. */
const QuickAdd = ({ label = 'A product card with sizes to pick and an add to cart button' }: DrawingPropsType) => (
  <Scene background={GREEN} label={label}>
    <circle cx='70' cy='60' fill='#46B89B' opacity='0.5' r='120' />
    <ellipse cx='178' cy='236' fill={UBE_DARK} opacity='0.3' rx='110' ry='8' />
    <rect fill={UBE_DARK} height='240' rx='18' width='160' x='98' y='12' />
    <rect fill={MANGO_LIGHT} height='232' rx='12' width='144' x='106' y='20' />
    <rect fill={LILAC} height='96' rx='12' width='144' x='106' y='20' />
    <Shirt color={CORAL} shade={CORAL_DARK} transform='translate(136 33) scale(0.93)' />
    <g className='move' style={getTiming({ delay: 0.1, duration: 0.6, y: 130 })}>
      <g transform='translate(106 122)'>
        <path d='M0 14 Q0 0 14 0 H130 Q144 0 144 14 V106 H0 Z' fill={WHITE} />
        <rect fill={LILAC_DARK} height='4' rx='2' width='24' x='60' y='6' />
        <text fill={UBE} fontSize='13' fontWeight='700' x='14' y='29'>
          Size
        </text>
        <rect fill={LILAC} height='30' rx='6' width='34' x='14' y='38' />
        <text fill={UBE} fontSize='14' fontWeight='700' x='26' y='58'>
          S
        </text>
        <rect
          className='pickbg'
          fill={UBE}
          height='30'
          rx='6'
          style={getTiming({ delay: 1 })}
          width='34'
          x='55'
          y='38'
        />
        <text
          className='picktx'
          fill={WHITE}
          fontSize='14'
          fontWeight='700'
          style={getTiming({ delay: 1 })}
          x='65'
          y='58'
        >
          M
        </text>
        <rect fill={LILAC} height='30' rx='6' width='34' x='96' y='38' />
        <text fill={UBE} fontSize='14' fontWeight='700' x='108' y='58'>
          L
        </text>
        <g className='nudge' style={getTiming({ delay: 1.5, scale: 0.93 })}>
          <rect fill={MANGO} height='26' rx='6' width='116' x='14' y='76' />
          <text fill={UBE_DARK} fontSize='12.5' fontWeight='700' x='38' y='93.5'>
            Add to cart
          </text>
        </g>
      </g>
    </g>
    <rect fill={UBE_DARK} height='5' rx='2.5' width='40' x='158' y='24' />
    <g transform='translate(20 132)'>
      <ellipse cx='32' cy='88' fill={UBE_DARK} opacity='0.25' rx='34' ry='5' />
      <path d='M4 24 H60 L66 86 H-2 Z' fill={MANGO} />
      <path d='M46 24 H60 L66 86 H50 Z' fill={MANGO_DARK} opacity='0.7' />
      <Line d='M18 32 V18 a14 14 0 0 1 28 0 V32' strokeWidth='4.5' />
      <circle cx='32' cy='58' fill={WHITE} r='11' />
      <Line d='M25 60 Q32 48 39 60' stroke={MANGO_DARK} strokeWidth='3' />
    </g>
    <g className='pop' style={getTiming({ delay: 1.8 })}>
      <circle cx='84' cy='142' fill={CORAL} r='14' />
      <text fill={WHITE} fontSize='15' fontWeight='700' x='79.5' y='147.5'>
        1
      </text>
    </g>
    <g transform='translate(280 20)'>
      <rect fill={UBE_DARK} height='76' opacity='0.2' rx='7' width='62' x='0' y='4' />
      <rect fill={WHITE} height='76' rx='7' width='62' x='-3' y='0' />
      <rect fill={CREAM} height='44' rx='4' width='50' x='3' y='6' />
      <Vase transform='translate(10 8) scale(0.62)' />
      <rect fill={UBE} height='5' rx='2.5' width='36' x='3' y='56' />
      <rect fill={MANGO_DARK} height='5' rx='2.5' width='22' x='3' y='65' />
    </g>
    <g transform='translate(280 112)'>
      <rect fill={UBE_DARK} height='76' opacity='0.2' rx='7' width='62' x='0' y='4' />
      <rect fill={WHITE} height='76' rx='7' width='62' x='-3' y='0' />
      <rect fill={LILAC} height='44' rx='4' width='50' x='3' y='6' />
      <Cushion color={VIOLET} shade={UBE_DARK} transform='translate(8 9) scale(0.6)' />
      <rect fill={UBE} height='5' rx='2.5' width='30' x='3' y='56' />
      <rect fill={MANGO_DARK} height='5' rx='2.5' width='22' x='3' y='65' />
    </g>
  </Scene>
);

export default QuickAdd;
