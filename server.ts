import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import {GoogleGenAI, Type} from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

class ApiConfigError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.statusCode = statusCode;
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ApiConfigError(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
      503,
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('500') ||
    msg.includes('INTERNAL')
  );
}

function isFallbackEligibleError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    isTransientError(err) ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

async function generateTextWithFallback<T>(
  ai: GoogleGenAI,
  buildParams: (model: string) => Parameters<GoogleGenAI['models']['generateContent']>[0],
): Promise<T> {
  const models = ['gemini-4-hydrogen'];
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await ai.models.generateContent(buildParams(model));
        const rawText = (res.text ?? '{}').trim();
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        const cleanedJson = (jsonMatch ? jsonMatch[0] : rawText)
          .replace(/^```json\s*/i, '')
          .replace(/```$/i, '')
          .trim();
        return JSON.parse(cleanedJson) as T;
      } catch (err) {
        lastError = err;
        if (!isFallbackEligibleError(err)) {
          throw err;
        }
        if (isTransientError(err) && attempt === 0) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }
        break;
      }
    }
  }
  throw lastError;
}

function parseErrorPayload(err: unknown): {status: number; message: string} {
  if (err instanceof ApiConfigError) {
    return {status: err.statusCode, message: err.message};
  }
  const message =
    err instanceof Error ? err.message : 'Unexpected server error occurred.';
  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected. Please verify your key in Settings > Secrets.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      message:
        'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (isTransientError(err)) {
    return {
      status: 503,
      message:
        'Gemini service is temporarily busy. Please try again in a few seconds.',
    };
  }
  return {status: 500, message};
}

const audioCache = new Map<string, string>();
const translationCache = new Map<
  string,
  {
    title: string;
    subtitle: string;
    narratorRole: string;
    transcript: string;
    historicalNote: string;
  }
>();
const MAX_AUDIO_CACHE = 60;
const MAX_TRANSLATION_CACHE = 60;

function setAudioCache(key: string, base64Wav: string) {
  if (audioCache.size >= MAX_AUDIO_CACHE) {
    const firstKey = audioCache.keys().next().value;
    if (firstKey) audioCache.delete(firstKey);
  }
  audioCache.set(key, base64Wav);
}

function setTranslationCache(
  key: string,
  val: {
    title: string;
    subtitle: string;
    narratorRole: string;
    transcript: string;
    historicalNote: string;
  },
) {
  if (translationCache.size >= MAX_TRANSLATION_CACHE) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey) translationCache.delete(firstKey);
  }
  translationCache.set(key, val);
}

const LANGUAGE_GUIDANCE: Record<string, string> = {
  English: 'English (warm Himalayan documentary prose)',
  Nepali: 'Nepali in Devanagari script (नेपाली — natural Darjeeling hill idiom)',
  Bengali: 'Bengali in Bengali script (বাংলা — literary and evocative)',
  Hindi: 'Hindi in Devanagari script (हिन्दी — clear, warm storytelling register)',
  Tibetan:
    'Tibetan in authentic Tibetan Uchen script (བོད་ཡིག / བོད་སྐད — traditional Darjeeling & Ghum Himalayan Buddhist cultural idiom)',
  Lepcha:
    'Lepcha in Lepcha script or Roman/Devanagari transliteration with indigenous Darjeeling/Mayel Lyang idioms (ᰛᰩᰵᰛᰧᰵ — Róngring)',
};

const EMOTION_STYLE_MAP: Record<string, string> = {
  nostalgic:
    'Speak slowly and tenderly with deep wistful nostalgia, gentle longing, soft unhurried pauses between phrases, and warm heartfelt emotion.',
  dramatic:
    'Speak with powerful theatrical intensity, bold dynamic range, vivid emphasis, resonant projection, and suspenseful pauses.',
  fireside:
    'Speak in a hushed, intimate, low-voiced fireside tone like a weathered elder beside glowing embers, slow and reflective with gentle sighs.',
  joyful:
    'Speak brightly with an audible warm smile, lively upbeat rhythm, crisp cheerful inflection, and celebratory festive energy!',
};

const VOICE_PERSONA_HINT: Record<string, string> = {
  Charon: 'Deep, resonant, seasoned baritone delivery.',
  Kore: 'Warm, expressive, clear melodic storyteller delivery.',
  Fenrir: 'Crisp, authoritative, steady documentary archivist delivery.',
  Puck: 'Brisk, alert, lively and energetic delivery.',
  Zephyr: 'Soft, luminous, gentle and soothing delivery.',
};

const LANGUAGE_SPEECH_HINT: Record<string, string> = {
  English: 'Speak in warm, expressive Himalayan English.',
  Nepali:
    'Speak naturally in fluent Nepali (Devanagari script) with authentic Himalayan inflection.',
  Bengali:
    'Speak naturally in expressive, melodic Bengali (Bangla script) with clear diction.',
  Hindi:
    'Speak naturally in expressive, warm Hindi (Devanagari script) with clear storytelling rhythm.',
  Tibetan:
    'Speak naturally in fluent, warm Himalayan Tibetan (བོད་སྐད) with authentic phrasing and respectful cadence.',
  Lepcha:
    'Speak naturally in warm, melodic Himalayan indigenous voice (Róngring — ᰛᰩᰵᰛᰧᰵ) celebrating ancestral Mayel Lyang mountain culture.',
};

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  // Trust reverse proxies (Cloudflare Tunnel, Tailscale Serve, nginx)
  app.set('trust proxy', true);

  // CORS configuration for external devices / mobile / tunnel access
  const configuredOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization',
    );
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({limit: '1mb'}));

  // Serve static images directly from workspace / public folder
  const srcAssetsDir = path.resolve(process.cwd(), 'src/assets');
  const publicAssetsDir = path.resolve(process.cwd(), 'public/assets/images');
  if (fs.existsSync(srcAssetsDir)) {
    app.use('/src/assets', express.static(srcAssetsDir));
  }
  if (fs.existsSync(publicAssetsDir)) {
    app.use('/assets/images', express.static(publicAssetsDir));
  }

  // Permissive short-link redirects for physical plaques and mobile scans
  app.get(['/qr/:slug', '/station/:slug'], (req, res) => {
    const slug = (req.params.slug ?? '').trim();
    if (slug) {
      res.redirect(302, `/?station=${encodeURIComponent(slug)}`);
      return;
    }
    res.redirect(302, '/');
  });

  app.get('/api/health', (req, res) => {
    res.json({
      ok: true,
      service: 'voices-of-the-himalayan-railway',
      protocol: req.protocol,
      host: req.get('host'),
      hasGeminiKey: Boolean(
        process.env.GEMINI_API_KEY &&
          process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
      ),
    });
  });

  app.post('/api/story/generate', async (req, res) => {
    try {
      const body = req.body as {
        stationName?: string;
        elevationMeters?: number;
        prompt?: string;
        perspective?: string;
        language?: string;
      };

      const stationName = (body.stationName ?? 'Ghum Station').trim().slice(0, 100);
      const elevationMeters = Number(body.elevationMeters) || 2258;
      const prompt = (body.prompt ?? '').trim().slice(0, 600);
      const perspective = (body.perspective ?? 'Railway Worker').trim();
      const language = (body.language ?? 'English').trim();
      const targetLanguageGuide =
        LANGUAGE_GUIDANCE[language] ?? LANGUAGE_GUIDANCE.English;

      if (!prompt) {
        res
          .status(400)
          .json({error: 'Please enter a topic or question to generate a story.'});
        return;
      }

      const ai = getAiClient();
      const parsed = await generateTextWithFallback<{
        title: string;
        narratorName: string;
        narratorRole: string;
        transcript: string;
        historicalNote: string;
      }>(ai, (model) => ({
        model,
        contents: `Station: ${stationName} (${elevationMeters} m above sea level).
Speaker perspective: ${perspective}.
Target Language: ${targetLanguageGuide}.
Listener request: ${prompt}`,
        config: {
          systemInstruction:
            'You are the oral-history curator for the Darjeeling Himalayan Railway (DHR), a UNESCO World Heritage 2ft narrow-gauge mountain railway opened in 1881. Craft deeply human, historically grounded, emotionally resonant spoken audio stories from the perspective of railway workers or Darjeeling locals. Keep the spoken transcript concise (120-165 words) so it sounds natural when read aloud. Write ALL returned fields strictly in the requested Target Language.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {type: Type.STRING},
              narratorName: {type: Type.STRING},
              narratorRole: {type: Type.STRING},
              transcript: {type: Type.STRING},
              historicalNote: {type: Type.STRING},
            },
            required: [
              'title',
              'narratorName',
              'narratorRole',
              'transcript',
              'historicalNote',
            ],
          },
        },
      }));

      res.json(parsed);
    } catch (err) {
      const {status, message} = parseErrorPayload(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/story/translate', async (req, res) => {
    try {
      const body = req.body as {
        storyId?: string;
        targetLanguage?: string;
        title?: string;
        subtitle?: string;
        narratorRole?: string;
        transcript?: string;
        historicalNote?: string;
      };

      const storyId = (body.storyId ?? '').trim();
      const targetLanguage = (body.targetLanguage ?? 'English').trim();
      const guide = LANGUAGE_GUIDANCE[targetLanguage];
      if (!guide) {
        res.status(400).json({error: 'Unsupported target language.'});
        return;
      }

      if (!body.transcript || !body.title) {
        res.status(400).json({error: 'Story content is required for translation.'});
        return;
      }

      const cacheKey = `${storyId}|${targetLanguage}`;
      const cached = translationCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ai = getAiClient();
      const parsed = await generateTextWithFallback<{
        title: string;
        subtitle: string;
        narratorRole: string;
        transcript: string;
        historicalNote: string;
      }>(ai, (model) => ({
        model,
        contents: `Translate this Darjeeling Himalayan Railway oral-history entry faithfully into ${guide}. Preserve proper nouns (DHR, Ghum, Kurseong, Tindharia, Batasia Loop, Kanchenjunga, Curzon) naturally in the target script.

Title: ${body.title}
Subtitle: ${body.subtitle ?? ''}
Narrator Role: ${body.narratorRole ?? ''}
Transcript: ${body.transcript}
Historical Note: ${body.historicalNote ?? ''}`,
        config: {
          systemInstruction:
            'You are a literary cultural translator specializing in Darjeeling Himalayan heritage across English, Nepali, Bengali, Hindi, Tibetan (བོད་སྐད), and Lepcha (ᰛᰩᰵᰛᰧᰵ). Preserve the spoken rhythm, emotional warmth, and historical accuracy.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {type: Type.STRING},
              subtitle: {type: Type.STRING},
              narratorRole: {type: Type.STRING},
              transcript: {type: Type.STRING},
              historicalNote: {type: Type.STRING},
            },
            required: [
              'title',
              'subtitle',
              'narratorRole',
              'transcript',
              'historicalNote',
            ],
          },
        },
      }));

      setTranslationCache(cacheKey, parsed);
      res.json(parsed);
    } catch (err) {
      const {status, message} = parseErrorPayload(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/audio/narrate', async (req, res) => {
    try {
      const body = req.body as {
        text?: string;
        voiceName?: string;
        style?: string;
        language?: string;
        emotion?: string;
        dialogueLines?: Array<{speaker: string; line: string; style?: string}>;
      };

      const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
      const voiceName =
        body.voiceName && allowedVoices.has(body.voiceName)
          ? body.voiceName
          : 'Charon';

      const emotionKey =
        body.emotion && EMOTION_STYLE_MAP[body.emotion]
          ? body.emotion
          : 'nostalgic';
      const language = body.language ?? 'English';
      const emotionStyle = EMOTION_STYLE_MAP[emotionKey];
      const voiceHint = VOICE_PERSONA_HINT[voiceName] ?? VOICE_PERSONA_HINT.Charon;
      const langHint =
        LANGUAGE_SPEECH_HINT[language] ?? LANGUAGE_SPEECH_HINT.English;
      const customStyle = (body.style ?? '').trim().slice(0, 140);
      // Lead strongly with the user's chosen emotion & voice timbre so story defaults never mute emotion
      const composedStyle = `${emotionStyle} ${voiceHint} ${langHint} ${emotionKey === 'nostalgic' ? customStyle : ''}`.trim();

      const dialogueLines = Array.isArray(body.dialogueLines)
        ? body.dialogueLines.filter((d) => d.speaker && d.line)
        : [];

      if (dialogueLines.length === 2) {
        const cacheKey = `dialogue|${language}|${emotionKey}|${voiceName}|${JSON.stringify(dialogueLines)}`;
        const cached = audioCache.get(cacheKey);
        if (cached) {
          res.json({audioBase64: cached, mimeType: 'audio/wav', cached: true});
          return;
        }

        const ai = getAiClient();
        let base64Audio: string | undefined;
        const ttsModels = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
        let lastDialogueErr: unknown;

        const secondaryVoice = voiceName === 'Kore' ? 'Charon' : 'Kore';

        for (const ttsModel of ttsModels) {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const response = await ai.models.generateContent({
                model: ttsModel,
                contents: [
                  {
                    role: 'user',
                    parts: dialogueLines.map((d) => ({
                      text: `${d.speaker}: ${d.line.slice(0, 1500)}`,
                      speechMetadata: {
                        speaker: d.speaker,
                        style: `${emotionStyle} ${langHint} ${d.style ?? ''}`.trim(),
                      },
                    })),
                  },
                ],
                config: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    multiSpeakerVoiceConfig: {
                      speakerVoiceConfigs: [
                        {
                          speaker: dialogueLines[0].speaker,
                          voiceConfig: {prebuiltVoiceConfig: {voiceName: secondaryVoice}},
                        },
                        {
                          speaker: dialogueLines[1].speaker,
                          voiceConfig: {prebuiltVoiceConfig: {voiceName}},
                        },
                      ],
                    },
                  },
                },
              });
              base64Audio =
                response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
              if (base64Audio) break;
            } catch (err) {
              lastDialogueErr = err;
              if (!isFallbackEligibleError(err)) throw err;
              if (isTransientError(err)) {
                await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
              } else {
                break; // 429 on this model: switch immediately to fallback model
              }
            }
          }
          if (base64Audio) break;
        }

        if (!base64Audio) {
          if (lastDialogueErr) throw lastDialogueErr;
          res.status(502).json({error: 'Audio model returned an empty audio stream.'});
          return;
        }

        setAudioCache(cacheKey, base64Audio);
        res.json({audioBase64: base64Audio, mimeType: 'audio/wav', cached: false});
        return;
      }

      const text = (body.text ?? '').trim().slice(0, 3500);
      if (!text) {
        res
          .status(400)
          .json({error: 'Text transcript is required for audio narration.'});
        return;
      }

      const cacheKey = `single|${language}|${emotionKey}|${voiceName}|${text}`;
      const cached = audioCache.get(cacheKey);
      if (cached) {
        res.json({audioBase64: cached, mimeType: 'audio/wav', cached: true});
        return;
      }

      const ai = getAiClient();
      let base64Audio: string | undefined;
      const ttsModels =
        emotionKey === 'dramatic' || emotionKey === 'joyful' || emotionKey === 'fireside'
          ? ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']
          : ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
      let lastTtsErr: unknown;

      for (const ttsModel of ttsModels) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const response = await ai.models.generateContent({
              model: ttsModel,
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text,
                      speechMetadata: {
                        style: composedStyle,
                      },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {voiceName},
                  },
                },
              },
            });
            base64Audio =
              response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) break;
          } catch (err) {
            lastTtsErr = err;
            if (!isFallbackEligibleError(err)) throw err;
            if (isTransientError(err) && attempt === 0) {
              await new Promise((r) => setTimeout(r, 450));
            } else {
              break;
            }
          }
        }
        if (base64Audio) break;
      }

      if (!base64Audio) {
        if (lastTtsErr) throw lastTtsErr;
        res.status(502).json({error: 'Audio model returned an empty audio stream.'});
        return;
      }

      setAudioCache(cacheKey, base64Audio);
      res.json({audioBase64: base64Audio, mimeType: 'audio/wav', cached: false});
    } catch (err) {
      const {status, message} = parseErrorPayload(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/fact-check', async (req, res) => {
    try {
      const body = req.body as {
        claim?: string;
        stationName?: string;
        language?: string;
      };

      const claim = (body.claim ?? '').trim().slice(0, 500);
      const stationName = (body.stationName ?? '').trim().slice(0, 100);
      const language = (body.language ?? 'English').trim();
      const targetLanguageGuide =
        LANGUAGE_GUIDANCE[language] ?? LANGUAGE_GUIDANCE.English;

      if (!claim) {
        res
          .status(400)
          .json({error: 'Please enter a DHR historical claim or question to verify.'});
        return;
      }

      const ai = getAiClient();

      type RawFactCheck = {
        verdict?: string;
        verdictLabel?: string;
        summary?: string;
        explanation?: string;
        correctedFact?: string;
      };

      const promptText = `Verify this claim or question about the Darjeeling Himalayan Railway (DHR) and its stations, locomotives, dates, or elevation records.
${stationName ? `Station context: ${stationName}.` : ''}
Respond in Target Language: ${targetLanguageGuide}.
Claim to fact-check: "${claim}"

Return a JSON object with exact keys:
- "verdict": strictly one of "Verified", "Partially Accurate", "Needs Context", or "Inaccurate" (always keep this enum value in English)
- "verdictLabel": natural translated label for the verdict in the Target Language
- "summary": one crisp sentence stating the ruling in the Target Language
- "explanation": 2 to 4 historically precise sentences citing verified dates, elevations, locomotive classes, or engineering facts in the Target Language
- "correctedFact": concise verified takeaway statement in the Target Language`;

      const systemInstruction =
        'You are the historical fact-checker for the Darjeeling Himalayan Railway Archive (UNESCO World Heritage Site Ref. 944, opened 1881, 2 ft / 610 mm narrow gauge, Ghum at 2,258 m, Batasia Loop opened 1919, B-Class 0-4-0ST saddle-tank steam locomotives). Be accurate, fair, and cite verified railway facts.';

      const models = ['gemini-4-hydrogen'];
      let parsed: RawFactCheck | null = null;
      let rawChunks: Array<{web?: {uri?: string; title?: string}}> = [];
      let searchQueries: string[] = [];
      let lastError: unknown;
      let searchUnavailable = false;

      for (const model of models) {
        const strategies = searchUnavailable
          ? [{useSearch: false, useSchema: true}]
          : [
              {useSearch: true, useSchema: true},
              {useSearch: false, useSchema: true},
            ];

        for (const strategy of strategies) {
          const maxAttempts = strategy.useSearch ? 1 : 2;
          for (let attempt = 0; attempt < maxAttempts; attempt++) {
            try {
              const response = await ai.models.generateContent({
                model,
                contents: promptText,
                config: {
                  systemInstruction,
                  ...(strategy.useSearch ? {tools: [{googleSearch: {}}]} : {}),
                  ...(strategy.useSchema
                    ? {
                        responseMimeType: 'application/json',
                        responseSchema: {
                          type: Type.OBJECT,
                          properties: {
                            verdict: {type: Type.STRING},
                            verdictLabel: {type: Type.STRING},
                            summary: {type: Type.STRING},
                            explanation: {type: Type.STRING},
                            correctedFact: {type: Type.STRING},
                          },
                          required: [
                            'verdict',
                            'verdictLabel',
                            'summary',
                            'explanation',
                            'correctedFact',
                          ],
                        },
                      }
                    : {}),
                },
              });

              const rawText = (response.text ?? '').trim();
              const jsonMatch = rawText.match(/\{[\s\S]*\}/);
              const cleanedJson = (jsonMatch ? jsonMatch[0] : rawText)
                .replace(/^```json\s*/i, '')
                .replace(/```$/i, '')
                .trim();
              parsed = JSON.parse(cleanedJson) as RawFactCheck;

              const metadata = response.candidates?.[0]?.groundingMetadata;
              if (Array.isArray(metadata?.groundingChunks)) {
                rawChunks = metadata.groundingChunks as typeof rawChunks;
              }
              if (Array.isArray(metadata?.webSearchQueries)) {
                searchQueries = metadata.webSearchQueries.filter(
                  (q): q is string => typeof q === 'string' && q.length > 0,
                );
              }
              break;
            } catch (err) {
              lastError = err;
              const msg = err instanceof Error ? err.message : String(err);
              if (strategy.useSearch) {
                if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
                  searchUnavailable = true;
                  break;
                }
                if (
                  msg.includes('400') ||
                  msg.includes('INVALID_ARGUMENT') ||
                  msg.includes('Json')
                ) {
                  break;
                }
              }
              if (!isFallbackEligibleError(err)) {
                throw err;
              }
              if (isTransientError(err)) {
                await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
                continue;
              }
              break;
            }
          }
          if (parsed) break;
        }
        if (parsed) break;
      }

      if (!parsed) {
        throw lastError ?? new Error('Fact check failed to produce a verdict.');
      }

      const allowedVerdicts = new Set([
        'Verified',
        'Partially Accurate',
        'Needs Context',
        'Inaccurate',
      ]);
      const verdict = allowedVerdicts.has(parsed.verdict ?? '')
        ? parsed.verdict!
        : 'Needs Context';

      const seenUrls = new Set<string>();
      const sources: Array<{title: string; uri: string}> = [];
      for (const chunk of rawChunks) {
        const uri = chunk?.web?.uri?.trim();
        const title = (chunk?.web?.title ?? '').trim();
        if (!uri || seenUrls.has(uri)) continue;
        try {
          const parsedUrl = new URL(uri);
          if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
            seenUrls.add(uri);
            sources.push({
              title: title || parsedUrl.hostname,
              uri: parsedUrl.toString(),
            });
          }
        } catch {
          // Ignore malformed grounding URI
        }
        if (sources.length >= 5) break;
      }

      res.json({
        verdict,
        verdictLabel: parsed.verdictLabel || verdict,
        summary: parsed.summary || '',
        explanation: parsed.explanation || '',
        correctedFact: parsed.correctedFact || '',
        sources,
        searchQueries,
      });
    } catch (err) {
      const {status, message} = parseErrorPayload(err);
      res.status(status).json({error: message});
    }
  });

  if (!IS_PROD) {
    if (!process.env.DISABLE_HMR && process.env.ENABLE_HMR !== 'true') {
      process.env.DISABLE_HMR = 'true';
    }
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : {server: httpServer},
        ws: hmrDisabled ? (false as const) : undefined,
      },
      appType: 'spa',
    });

    if (hmrDisabled) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed) {
            next();
            return;
          }
          const safeClientCode = transformed.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR disabled: WebSocket transport disabled */',
            )
            .replace(
              'setupForwardConsoleHandler(transport, forwardConsole);',
              '',
            )
            .replace(
              'throw new SendBeforeConnectError("send was called before connect")',
              'return',
            )
            .replace(
              'throw new SendBeforeConnectError("invoke was called before connect")',
              'return void 0',
            )
            .replace(
              'ws.send(JSON.stringify(data));',
              'if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));',
            );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.send(safeClientCode);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/qr/') || req.path.startsWith('/station/')) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Voices of the Himalayan Railway running on http://0.0.0.0:${PORT}`,
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
