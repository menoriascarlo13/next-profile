// Stands in for the Claude API. The question decides the reply, and requests the real API rejects get a 400 here too.
const { createServer } = require('node:http');

const PORT = 4020;

const getReply = ({ max_tokens: maxTokens, messages, model, system, temperature }) => {
  if (model !== 'claude-haiku-5-5' || !maxTokens || temperature !== undefined) return [400, { error: 'Bad request' }];

  const question = messages[0].content;
  if (question === 'Fail') return [500, { type: 'error', error: { type: 'api_error', message: 'Simulated outage' } }];

  const reply = (text, stopReason = 'end_turn') => [
    200,
    {
      content: [
        { signature: 'x', thinking: '', type: 'thinking' },
        { text, type: 'text' }
      ],
      id: 'msg_test',
      model,
      role: 'assistant',
      stop_reason: stopReason,
      stop_sequence: null,
      type: 'message',
      usage: { input_tokens: 1, output_tokens: 1 }
    }
  ];
  if (question === 'Refuse') return reply('', 'refusal');
  if (question === 'Cut off') return reply('Half an ans', 'max_tokens');
  // Shows a test which sources Claude was given
  if (question === 'Sources') return reply(system);

  return reply(`Answer to: ${question}`);
};

createServer((req, res) => {
  let text = '';
  req.on('data', (chunk) => {
    text += chunk;
  });
  req.on('end', () => {
    const isMessage = req.method === 'POST' && req.url === '/v1/messages';
    const [status, body] = isMessage ? getReply(JSON.parse(text)) : [200, { ok: true }];

    // Slow enough for a test to see the waiting state
    setTimeout(
      () => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(body));
      },
      isMessage ? 400 : 0
    );
  });
}).listen(PORT);
