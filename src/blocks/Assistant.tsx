import { FormEvent, useEffect, useId, useRef, useState } from 'react';

import { ASSISTANT_ENDPOINT, MAX_QUESTION_LENGTH } from '@/configs/assistant';
import getEditable from '@/tools/getEditable';
import getTiming from '@/tools/getTiming';
import { BlockPropsType } from '@/types/Blok';
import { AssistantBlok } from '@/types/storyblok/components';

const ERROR = 'Sorry, that did not work. Please try again, or use the contact section below.';
const ERROR_TOO_MANY = 'You have asked a lot of questions. Please try again in 10 minutes.';

type ExchangeType = {
  answer: string;
  question: string;
};

const Assistant = ({ blok, headingClassName, id }: BlockPropsType<AssistantBlok>) => {
  const [question, setQuestion] = useState('');
  const [exchange, setExchange] = useState<ExchangeType | null>(null);
  const [error, setError] = useState('');
  const [isWaiting, setIsWaiting] = useState(false);
  const answerRef = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const suggestions = String(blok.suggestions ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line, index, lines) => line && lines.indexOf(line) === index);

  // The first answer replaces the suggestions. Whoever pressed one with the keyboard would lose their place.
  useEffect(() => {
    if (exchange && document.activeElement === document.body) answerRef.current?.focus({ preventScroll: true });
  }, [exchange]);

  if (!blok.title && suggestions.length === 0) return null;

  const ask = async (text: string) => {
    const nextQuestion = text.trim();
    if (!nextQuestion || isWaiting) return;

    // Also for a suggestion, so the question is still there when something goes wrong
    setQuestion(nextQuestion);
    setError('');
    setIsWaiting(true);

    try {
      const response = await fetch(ASSISTANT_ENDPOINT, {
        body: JSON.stringify({ question: nextQuestion }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
      });

      if (response.ok) {
        const { answer } = await response.json();
        setExchange({ answer, question: nextQuestion });
        setQuestion('');
      } else {
        setError(response.status === 429 ? ERROR_TOO_MANY : ERROR);
      }
    } catch {
      setError(ERROR);
    }
    setIsWaiting(false);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    ask(question);
  };

  return (
    <section {...getEditable(blok)} className='grid items-center gap-x-14 gap-y-5 [&>*]:min-w-0 lg:grid-cols-2' id={id}>
      {blok.title && (
        <h2 className={`${headingClassName} md:!mb-0`} data-enter='title'>
          {blok.title}
        </h2>
      )}
      <div className='rounded-button bg-ube-dark p-5 md:p-9' data-enter=''>
        {!exchange && suggestions.length > 0 && (
          <ul className='mb-7 flex flex-wrap gap-2.5'>
            {suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button
                  aria-disabled={isWaiting}
                  className='min-h-[48px] rounded-button border-2 border-lilac px-[18px] py-2 text-left font-semibold hover:underline aria-disabled:cursor-default aria-disabled:no-underline'
                  onClick={() => ask(suggestion)}
                  type='button'
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div aria-live='polite'>
          {exchange && (
            <div ref={answerRef} className='mb-7 flex flex-col gap-[18px]' tabIndex={-1}>
              <p className='max-w-full self-end break-words rounded-button bg-lilac px-5 py-3 text-ube'>
                {exchange.question}
              </p>
              <p key={exchange.answer} className='answer whitespace-pre-line break-words'>
                {exchange.answer}
              </p>
            </div>
          )}
          {isWaiting && (
            <p className='mb-4'>
              Looking for an answer
              <span className='sr-only'>…</span>
              <span aria-hidden='true' className='ml-2 inline-flex gap-[7px]'>
                {[0, 0.15, 0.3].map((delay) => (
                  <span key={delay} className='dot h-2 w-2 rounded-full bg-mango' style={getTiming({ delay })} />
                ))}
              </span>
            </p>
          )}
        </div>
        <form className='flex flex-col gap-3 md:flex-row' onSubmit={onSubmit}>
          <input
            aria-describedby={error ? errorId : undefined}
            aria-label='Your question'
            autoComplete='off'
            className='min-h-[54px] w-full min-w-0 rounded-button bg-white px-4 text-ube placeholder:text-ube/80 md:flex-1'
            maxLength={MAX_QUESTION_LENGTH}
            onChange={({ target }) => setQuestion(target.value)}
            placeholder='Type a question'
            readOnly={isWaiting}
            type='text'
            value={question}
          />
          <button
            aria-disabled={isWaiting}
            className='min-h-[54px] rounded-button bg-mango px-7 font-bold text-ube-dark hover:underline aria-disabled:cursor-default aria-disabled:no-underline'
            type='submit'
          >
            Ask
          </button>
        </form>
        <p className='mt-3 font-semibold text-mango empty:hidden' id={errorId} role='alert'>
          {error}
        </p>
        <p className='mt-3.5 text-base'>AI by Claude. It can be wrong, so keep private details out.</p>
      </div>
    </section>
  );
};

export default Assistant;
