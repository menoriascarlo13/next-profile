import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Label, Line, Scene } from './parts';

/** The message types itself, then "Linen" fills in and gets a check. */
const ClaudeShopify = ({
  label = 'A chat message, set material to linen, filling in the material field of a product'
}: DrawingPropsType) => (
  <Scene background={MANGO} label={label}>
    <path d='M24 28 H226 V80 H70 L48 100 V80 H24 Z' fill={UBE} />
    <Label
      className='type'
      fill={WHITE}
      fontSize='16'
      fontWeight='600'
      style={getTiming({ delay: 0.1, duration: 0.9 })}
      textAnchor='start'
      x='42'
      y='60'
    >
      Set material to linen
    </Label>
    <rect fill={WHITE} height='104' rx='4' width='216' x='120' y='112' />
    <rect fill={LILAC} height='72' rx='3' width='56' x='136' y='128' />
    <path d='M150 154 H178 L180 177 H148 Z' fill={UBE} />
    <Line d='M158 159 V152 A6 6 0 0 1 170 152 V159' strokeWidth='3' />
    <Label fontSize='14' fontWeight='500' textAnchor='start' x='206' y='146'>
      Material
    </Label>
    <rect fill={LILAC} height='38' rx='3' width='112' x='206' y='158' />
    <Label
      className='type'
      fontSize='16'
      style={getTiming({ delay: 1.2, duration: 0.4 })}
      textAnchor='start'
      x='218'
      y='183'
    >
      Linen
    </Label>
    <Line
      className='draw'
      d='M288 177 l7 7 l13 -14'
      strokeWidth='4'
      style={getTiming({ delay: 1.7, duration: 0.25, length: 30 })}
    />
  </Scene>
);

export default ClaudeShopify;
