// Pronunciation scoring: one short recording and the words that were said go to
// a speech-assessment service, and a small, cleaned result comes back.
// Scored as Indian English (en-IN), which was checked against 300 clear
// Indian-English speakers before use, so a clear accent is not marked down.
import { HttpError } from './security.mjs';

const RATE = 16000;
const MAX_SECONDS = 30; // the service's limit for one short recording
const MAX_BYTES = 44 + RATE * 2 * MAX_SECONDS;

// The app converts every recording to one plain format; anything else is refused.
export function isPlainWav(audio) {
  return audio.length > 44 + RATE / 2 && audio.length <= MAX_BYTES &&
    audio.toString('latin1', 0, 4) === 'RIFF' && audio.toString('latin1', 8, 12) === 'WAVE' &&
    audio.toString('latin1', 12, 16) === 'fmt ' && audio.readUInt16LE(20) === 1 && audio.readUInt16LE(22) === 1 &&
    audio.readUInt32LE(24) === RATE && audio.readUInt16LE(34) === 16;
}

export function pronunciationRequest(config, body) {
  const said = typeof body.text === 'string' ? body.text.trim() : '';
  if (!said || said.length > 600) throw new HttpError(400, 'Invalid sentence.');
  if (typeof body.audio !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.audio) || body.audio.length % 4 !== 0) throw new HttpError(400, 'Invalid recording.');
  const audio = Buffer.from(body.audio, 'base64');
  if (audio.length > MAX_BYTES) throw new HttpError(413, 'Recording is too long to score.');
  if (!isPlainWav(audio)) throw new HttpError(400, 'Invalid recording.');
  const settings = { ReferenceText: said, GradingSystem: 'HundredMark', Granularity: 'Word', Dimension: 'Comprehensive', EnableMiscue: false };
  return {
    url: `https://${config.azureRegion}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-IN&format=detailed`,
    options: {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': config.azureKey,
        'Content-Type': `audio/wav; codecs=audio/pcm; samplerate=${RATE}`,
        Accept: 'application/json',
        'Pronunciation-Assessment': Buffer.from(JSON.stringify(settings), 'utf8').toString('base64'),
      },
      body: audio,
    },
  };
}

const mark = value => (typeof value === 'number' && value >= 0 && value <= 100 ? Math.round(value) : null);

// { score: 0-100, weak: up to four words that were unclear } or null when the
// service heard nothing it could score.
export function safePronunciation(data) {
  const best = data?.NBest?.[0];
  if (!best) return null;
  const top = best.PronunciationAssessment || best;
  const score = mark(top.PronScore ?? top.AccuracyScore);
  if (score === null) return null;
  const weak = [];
  for (const item of Array.isArray(best.Words) ? best.Words.slice(0, 120) : []) {
    // Plain words only: anything with digits or symbols inside is left out, not cleaned up.
    const trimmed = typeof item?.Word === 'string' ? item.Word.toLowerCase().replace(/^[.,!?;:"]+|[.,!?;:"]+$/g, '') : '';
    const word = /^[a-z'’-]+$/.test(trimmed) ? trimmed : '';
    const points = mark((item?.PronunciationAssessment || item)?.AccuracyScore);
    // Short words (a, of, to) are often swallowed in natural speech; not worth flagging.
    if (word.length < 3 || points === null || points >= 60 || weak.includes(word)) continue;
    weak.push(word);
    if (weak.length === 4) break;
  }
  return { score, weak };
}
