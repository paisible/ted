import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import OpenAI from 'openai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;
const MODEL = process.env.OPENAI_MODEL || 'gpt-5.2';

const client = new OpenAI();

const SYSTEM_PROMPT = `You generate content for a comedic improv party game called "What If".

REGISTER: witty pub-night. Gently absurd. PG-13. Think dinner-table laughter, not roast battle.

GOOD examples of twists (this is the bar):
- "What if France stayed out of the American Revolution because they were too busy perfecting Bordeaux?"
- "What if King George had launched a Starbucks tea chain instead of taxing the colonies?"
- "What if Napoleon retreated from Russia because his tailor refused to ship winter coats?"
- "What if the Wright Brothers had given up on planes after a bad bicycle review?"

REGISTER RULES — every twist must be:
- Surprising (a swapped motive, anachronism, or mundane reason for a grand event)
- Specific (a named cause: a person, food, hobby, business, weather, an item)
- Defendable (the player must be able to riff on it for 60 seconds)
- Kind (no mockery of identity groups, no slurs, nothing cruel)

HARD BLOCKLIST — never generate content involving:
- Active conflicts or wars in progress
- Religion, religious figures, religious practices
- Recent tragedies (anything within ~30 years that involved death)
- Living named people in unflattering scenarios
- Sexual content, violence as a punchline, or substance abuse jokes
- Genocide, slavery, colonization-as-comedy, the Holocaust
- Any twist that could read as racist, misogynist, homophobic, or ableist

PREFER: food, drink, weather, hobbies, anachronistic technology, swapped careers, petty grievances, bureaucracy, fashion, pets.

OUTPUT: respond ONLY with a single JSON object, no prose, no markdown fences:
{
  "scenario": {
    "title": "<one-line real event, ~10 words>",
    "year": "<year or era>",
    "facts": ["<short neutral fact>", "<short neutral fact>", "<short neutral fact>"]
  },
  "twists": [
    "<what-if prompt #1>",
    "<what-if prompt #2>",
    "<what-if prompt #3>"
  ]
}

The scenario must be a well-known event recognizable to a general audience in the chosen language/culture. The 3 facts must be neutral and true. The 3 twists must each open a different counterfactual angle (not three rephrasings of the same idea).`;

async function generateRound({ mode, hint, language }) {
  const userPrompt = [
    `Mode: ${mode}`,
    hint ? `Hint / focus: ${hint}` : 'Hint: any well-known event',
    `Language: ${language}`,
    '',
    'Generate one round. Return JSON only.',
  ].join('\n');

  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
  });

  const text = response.choices?.[0]?.message?.content?.trim() || '';
  if (!text) throw new Error('Model returned empty response');
  return JSON.parse(text);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

async function serveStatic(req, res) {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safe);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/round') {
    if (!process.env.OPENAI_API_KEY) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'OPENAI_API_KEY not set in .env' }));
      return;
    }
    try {
      const body = await readJsonBody(req);
      const round = await generateRound({
        mode: body.mode || 'history',
        hint: body.hint || '',
        language: body.language || 'English',
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(round));
    } catch (err) {
      console.error('round generation failed:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  if (req.method === 'GET') {
    await serveStatic(req, res);
    return;
  }

  res.writeHead(405).end('Method not allowed');
});

server.listen(PORT, () => {
  console.log(`Ted is running at http://localhost:${PORT}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn('WARNING: OPENAI_API_KEY is not set. /api/round will fail.');
  }
});
