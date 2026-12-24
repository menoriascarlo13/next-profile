import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Line, Scene } from './parts';

const SERVICES = [
  { delay: 0.1, icon: 'M54 50 H86 V72 H54 Z M54 51 L70 63 L86 51', name: 'email', strokeWidth: 4, x: 70, y: 60 },
  {
    delay: 0.3,
    icon: 'M272 50 H294 V70 H272 Z M294 57 H303 L309 63 V70 H294',
    name: 'delivery',
    strokeWidth: 4,
    x: 290,
    y: 60
  },
  { delay: 0.5, icon: 'M52 173 H88 V195 H52 Z M52 181 H88', name: 'payments', strokeWidth: 4, x: 70, y: 184 },
  { delay: 0.7, icon: 'M276 197 V186 M290 197 V172 M304 197 V179', name: 'reports', strokeWidth: 7, x: 290, y: 184 }
];

/** Lines grow out of the store, and the services appear at their ends. */
const Integrations = ({ label = 'A store connected to email, delivery, payments and reports' }: DrawingPropsType) => (
  <Scene background={WHITE} label={label}>
    {SERVICES.map(({ delay, name, x, y }) => (
      <Line
        key={name}
        className='draw'
        d={`M180 120 L${x} ${y}`}
        stroke={LILAC}
        strokeWidth='7'
        style={getTiming({ delay, duration: 0.4, length: 130 })}
      />
    ))}
    <circle cx='180' cy='120' fill={MANGO} r='50' />
    <path d='M158 104 H202 L205 140 H155 Z' fill={UBE} />
    <Line d='M170 112 V102 A10 10 0 0 1 190 102 V112' stroke={WHITE} strokeWidth='3.08' />
    {SERVICES.map(({ delay, icon, name, strokeWidth, x, y }) => (
      <g key={name} className='pop' style={getTiming({ delay: delay + 0.2 })}>
        <circle cx={x} cy={y} fill={UBE} r='34' />
        <Line d={icon} stroke={WHITE} strokeWidth={strokeWidth} />
      </g>
    ))}
  </Scene>
);

export default Integrations;
