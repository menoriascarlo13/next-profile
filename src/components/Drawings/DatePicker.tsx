import { LILAC, MANGO, UBE, UBE_DARK, WHITE } from './colors';
import { DrawingPropsType, Label, Line, Scene } from './parts';

const PICKED_DAY = 18;

const DAYS = Array.from({ length: 28 }, (_, index) => ({
  day: index + 1,
  x: 77 + (index % 7) * 34,
  y: 100 + Math.floor(index / 7) * 32
}));

/** The marker moves across the calendar and settles on 18, behind the numbers so they stay readable. */
const DatePicker = ({ label = 'A calendar with one day selected' }: DrawingPropsType) => (
  <Scene background={LILAC} label={label}>
    <rect fill={WHITE} height='196' rx='4' width='264' x='48' y='24' />
    <rect fill={UBE} height='42' rx='4' width='264' x='48' y='24' />
    <Line d='M74 37 L66 45 L74 53' stroke={WHITE} strokeWidth='4' />
    <Line d='M286 37 L294 45 L286 53' stroke={WHITE} strokeWidth='4' />
    <Label fill={WHITE} x='180' y='51'>
      Pick a day
    </Label>
    <circle className='day' cx='179' cy='159' fill={MANGO} r='15' />
    {DAYS.map(({ day, x, y }) => (
      <Label
        key={day}
        fill={day === PICKED_DAY ? UBE_DARK : UBE}
        fontSize='14'
        fontWeight={day === PICKED_DAY ? '700' : '500'}
        x={x}
        y={y}
      >
        {day}
      </Label>
    ))}
  </Scene>
);

export default DatePicker;
