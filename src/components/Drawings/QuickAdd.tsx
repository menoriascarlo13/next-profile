import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, UBE_DARK, WHITE } from './colors';
import { DrawingPropsType, Label, Line, Scene } from './parts';

/** The panel slides up, M gets selected, and Add to cart is pressed. */
const QuickAdd = ({ label = 'A product card with sizes to pick and an add to cart button' }: DrawingPropsType) => (
  <Scene background={WHITE} label={label}>
    <rect fill={LILAC} height='188' rx='4' width='130' x='40' y='26' />
    <rect fill={MANGO} height='122' rx='4' width='130' x='40' y='26' />
    <path d='M78 71 H132 L135 115 H75 Z' fill={UBE} />
    <Line d='M93 80 V68 A12 12 0 0 1 117 68 V80' strokeWidth='3.78' />
    <rect fill={UBE} height='9' width='72' x='54' y='164' />
    <rect fill={UBE} height='9' width='44' x='54' y='184' />
    <g className='move' style={getTiming({ delay: 0.1, duration: 0.6, y: 170 })}>
      <rect fill={WHITE} height='124' rx='4' stroke={UBE} strokeWidth='5' width='176' x='150' y='72' />
      <rect fill={LILAC} height='36' rx='3' width='38' x='168' y='90' />
      <Label x='187' y='114'>
        S
      </Label>
      <rect
        className='pickbg'
        fill={UBE}
        height='36'
        rx='3'
        style={getTiming({ delay: 1 })}
        width='38'
        x='216'
        y='90'
      />
      <Label className='picktx' fill={WHITE} style={getTiming({ delay: 1 })} x='235' y='114'>
        M
      </Label>
      <rect fill={LILAC} height='36' rx='3' width='38' x='264' y='90' />
      <Label x='283' y='114'>
        L
      </Label>
      <g className='nudge' style={getTiming({ delay: 1.5, scale: 0.93 })}>
        <rect fill={MANGO} height='38' rx='3' width='140' x='168' y='140' />
        <Label fill={UBE_DARK} x='238' y='165'>
          Add to cart
        </Label>
      </g>
    </g>
  </Scene>
);

export default QuickAdd;
