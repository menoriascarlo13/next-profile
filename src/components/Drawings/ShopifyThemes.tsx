import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Scene } from './parts';

/** A section slides across the store page into its place. */
const ShopifyThemes = ({ label = 'A store page with one section being moved into place' }: DrawingPropsType) => (
  <Scene background={WHITE} label={label}>
    <rect fill={LILAC} height='192' rx='4' width='190' x='50' y='24' />
    <rect fill={UBE} height='22' rx='4' width='190' x='50' y='24' />
    <rect fill={MANGO} height='50' width='158' x='66' y='60' />
    {[66, 122, 178].map((x) => (
      <rect key={x} fill={UBE} height='40' width='46' x={x} y='122' />
    ))}
    <rect fill={WHITE} height='28' width='158' x='66' y='174' />
    <g className='move' style={getTiming({ delay: 0.2, duration: 0.9, x: -150, y: 32 })}>
      <rect fill={WHITE} height='52' rx='4' stroke={MANGO} strokeWidth='5' width='132' x='196' y='142' />
      <rect fill={UBE} height='8' width='56' x='210' y='157' />
      <rect fill={LILAC} height='8' width='36' x='210' y='172' />
      <circle cx='302' cy='168' fill={MANGO} r='12' />
    </g>
  </Scene>
);

export default ShopifyThemes;
