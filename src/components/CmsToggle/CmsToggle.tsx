import useTexts from '@/hooks/useTexts';

type CmsTogglePropsType = {
  isOn: boolean;
  onToggle: () => void;
};

// The label says what a click does, so there is no aria-pressed: "Hide, pressed" would contradict itself
const CmsToggle = ({ isOn, onToggle }: CmsTogglePropsType) => {
  const { cms } = useTexts();

  return (
    <div className='section-frame flex flex-wrap items-center justify-between gap-x-8 gap-y-3 bg-ube-dark py-4 text-lilac'>
      <p>{cms.note}</p>
      <button
        className='min-h-[46px] rounded-button border-2 border-mango px-5 font-bold text-mango hover:underline'
        onClick={onToggle}
        type='button'
      >
        {isOn ? cms.hide : cms.show}
      </button>
    </div>
  );
};

export default CmsToggle;
