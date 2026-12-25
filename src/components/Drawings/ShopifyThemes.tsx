import getTiming from '@/tools/getTiming';

import {
  CORAL,
  CREAM,
  GREEN_LIGHT,
  GREEN_PALE,
  LILAC,
  LILAC_DARK,
  MANGO,
  MANGO_DARK,
  MAUVE,
  UBE,
  UBE_DARK,
  VIOLET,
  WHITE
} from './colors';
import { Armchair, Cursor, Cushion, Lamp, Plant, Vase } from './objects';
import { DrawingPropsType, Scene } from './parts';

/** A section slides across the store page into its place. */
const ShopifyThemes = ({ label = 'A store page with one section being moved into place' }: DrawingPropsType) => (
  <Scene background='#BFE5DA' label={label}>
    <g transform='translate(14 0)'>
      <rect fill={UBE_DARK} height='214' opacity='0.18' rx='9' width='250' x='45' y='21' />
      <rect fill={WHITE} height='214' rx='9' width='250' x='40' y='14' />
      <path d='M40 32 V23 a9 9 0 0 1 9 -9 H281 a9 9 0 0 1 9 9 V32 Z' fill={UBE} />
      <circle cx='51' cy='23' fill={CORAL} r='3' />
      <circle cx='61' cy='23' fill={MANGO} r='3' />
      <circle cx='71' cy='23' fill={GREEN_LIGHT} r='3' />
      <rect fill={UBE} height='7' rx='3.5' width='38' x='52' y='40' />
      <rect fill={LILAC_DARK} height='6' rx='3' width='20' x='196' y='41' />
      <rect fill={LILAC_DARK} height='6' rx='3' width='20' x='222' y='41' />
      <rect fill={LILAC_DARK} height='6' rx='3' width='20' x='248' y='41' />
      <rect
        fill='none'
        height='86'
        rx='6'
        stroke={MAUVE}
        strokeDasharray='6 5'
        strokeWidth='2'
        width='226'
        x='52'
        y='56'
      />
      <rect fill={CREAM} height='64' rx='5' width='70' x='52' y='152' />
      <Vase transform='translate(71 164) scale(0.76)' />
      <rect fill={LILAC} height='64' rx='5' width='70' x='130' y='152' />
      <Cushion transform='translate(147 157) scale(0.72)' />
      <rect fill={GREEN_PALE} height='64' rx='5' width='70' x='208' y='152' />
      <Lamp height={80} transform='translate(224 155) scale(0.72)' />
      <g className='move' style={getTiming({ delay: 0.2, duration: 0.9, x: 60, y: 38 })}>
        <rect fill={UBE_DARK} height='86' opacity='0.22' rx='6' width='196' x='87' y='67' />
        <g transform='translate(82 60)'>
          <rect fill={MANGO} height='86' rx='6' width='196' x='0' y='0' />
          <rect fill={MANGO_DARK} height='18' opacity='0.55' width='196' x='0' y='68' />
          <rect fill={WHITE} height='34' rx='2' width='46' x='18' y='10' />
          <rect fill={LILAC_DARK} height='26' width='38' x='22' y='14' />
          <path d='M22 40 L36 24 L46 34 L52 28 L60 36 V40 Z' fill={VIOLET} />
          <Lamp color={WHITE} glow={WHITE} height={74} shade={LILAC_DARK} transform='translate(118 6) scale(0.98)' />
          <Armchair color={UBE} seat={VIOLET} shade={UBE_DARK} transform='translate(56 16) scale(0.72)' />
          <Plant transform='translate(150 22) scale(0.72)' />
          <rect fill={UBE_DARK} height='11' rx='5.5' width='34' x='10' y='54' />
          <rect fill={MANGO} height='3' rx='1.5' width='24' x='15' y='58' />
        </g>
        <rect fill='none' height='90' rx='8' stroke={UBE} strokeWidth='3' width='200' x='80' y='58' />
        <rect fill={WHITE} height='8' rx='2' stroke={UBE} strokeWidth='2.5' width='8' x='76' y='54' />
        <rect fill={WHITE} height='8' rx='2' stroke={UBE} strokeWidth='2.5' width='8' x='276' y='54' />
        <rect fill={WHITE} height='8' rx='2' stroke={UBE} strokeWidth='2.5' width='8' x='76' y='144' />
        <rect fill={WHITE} height='8' rx='2' stroke={UBE} strokeWidth='2.5' width='8' x='276' y='144' />
        <Cursor transform='translate(262 128) scale(1.25)' />
      </g>
    </g>
  </Scene>
);

export default ShopifyThemes;
