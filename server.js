// server.ts
import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
var PORT = Number(process.env.PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
var ApiConfigError = class extends Error {
  constructor(message, statusCode = 503) {
    super(message);
    this.statusCode = statusCode;
  }
};
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new ApiConfigError(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.",
      503
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
function isTransientError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("high demand") || msg.includes("500") || msg.includes("INTERNAL");
}
function isFallbackEligibleError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return isTransientError(err) || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
}
async function generateTextWithFallback(ai, buildParams) {
  const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  let lastError;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await ai.models.generateContent(buildParams(model));
        return JSON.parse((res.text ?? "{}").trim());
      } catch (err) {
        lastError = err;
        if (!isTransientError(err)) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}
function parseErrorPayload(err) {
  if (err instanceof ApiConfigError) {
    return { status: err.statusCode, message: err.message };
  }
  const message = err instanceof Error ? err.message : "Unexpected server error occurred.";
  if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Gemini API key was rejected. Please verify your key in Settings > Secrets."
    };
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return {
      status: 429,
      message: "Gemini API rate limit reached. Please wait a moment and try again."
    };
  }
  if (isTransientError(err)) {
    return {
      status: 503,
      message: "Gemini service is temporarily busy. Please try again in a few seconds."
    };
  }
  return { status: 500, message };
}
var audioCache = /* @__PURE__ */ new Map();
var translationCache = /* @__PURE__ */ new Map();
var MAX_AUDIO_CACHE = 60;
var MAX_TRANSLATION_CACHE = 60;
function setAudioCache(key, base64Wav) {
  if (audioCache.size >= MAX_AUDIO_CACHE) {
    const firstKey = audioCache.keys().next().value;
    if (firstKey) audioCache.delete(firstKey);
  }
  audioCache.set(key, base64Wav);
}
function setTranslationCache(key, val) {
  if (translationCache.size >= MAX_TRANSLATION_CACHE) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey) translationCache.delete(firstKey);
  }
  translationCache.set(key, val);
}
var LANGUAGE_GUIDANCE = {
  English: "English (warm Himalayan documentary prose)",
  Nepali: "Nepali in Devanagari script (\u0928\u0947\u092A\u093E\u0932\u0940 \u2014 natural Darjeeling hill idiom)",
  Bengali: "Bengali in Bengali script (\u09AC\u09BE\u0982\u09B2\u09BE \u2014 literary and evocative)",
  Hindi: "Hindi in Devanagari script (\u0939\u093F\u0928\u094D\u0926\u0940 \u2014 clear, warm storytelling register)",
  Tibetan: "Tibetan in authentic Tibetan Uchen script (\u0F56\u0F7C\u0F51\u0F0B\u0F61\u0F72\u0F42 / \u0F56\u0F7C\u0F51\u0F0B\u0F66\u0F90\u0F51 \u2014 traditional Darjeeling & Ghum Himalayan Buddhist cultural idiom)",
  Lepcha: "Lepcha in Lepcha script or Roman/Devanagari transliteration with indigenous Darjeeling/Mayel Lyang idioms (\u1C1B\u1C29\u1C35\u1C1B\u1C27\u1C35 \u2014 R\xF3ngring)"
};
var EMOTION_STYLE_MAP = {
  nostalgic: "Deeply nostalgic, tender, and heartfelt oral historian with gentle wistful pauses and warm human emotion",
  dramatic: "Poetic, vivid, awe-filled cinematic narrator with expressive cadence and dramatic mountain resonance",
  fireside: "Intimate, weathered elder speaking quietly beside a warm coal stove with unhurried reflective sighs",
  joyful: "Warm, proud, bright festival storyteller celebrating living Darjeeling heritage with smiling energy"
};
var LANGUAGE_SPEECH_HINT = {
  English: "Speak in warm, expressive Himalayan English.",
  Nepali: "Speak naturally in fluent Nepali (Devanagari script) with authentic Himalayan inflection.",
  Bengali: "Speak naturally in expressive, melodic Bengali (Bangla script) with clear diction.",
  Hindi: "Speak naturally in expressive, warm Hindi (Devanagari script) with clear storytelling rhythm.",
  Tibetan: "Speak naturally in fluent, warm Himalayan Tibetan (\u0F56\u0F7C\u0F51\u0F0B\u0F66\u0F90\u0F51) with authentic phrasing and respectful cadence.",
  Lepcha: "Speak naturally in warm, melodic Himalayan indigenous voice (R\xF3ngring \u2014 \u1C1B\u1C29\u1C35\u1C1B\u1C27\u1C35) celebrating ancestral Mayel Lyang mountain culture."
};
async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set("trust proxy", true);
  const configuredOrigins = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.setHeader("Access-Control-Allow-Origin", origin || "*");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });
  app.use(express.json({ limit: "1mb" }));
  const srcAssetsDir = path.resolve(process.cwd(), "src/assets");
  const publicAssetsDir = path.resolve(process.cwd(), "public/assets/images");
  if (fs.existsSync(srcAssetsDir)) {
    app.use("/src/assets", express.static(srcAssetsDir));
  }
  if (fs.existsSync(publicAssetsDir)) {
    app.use("/assets/images", express.static(publicAssetsDir));
  }
  app.get(["/qr/:slug", "/station/:slug"], (req, res) => {
    const slug = (req.params.slug ?? "").trim();
    if (slug) {
      res.redirect(302, `/?station=${encodeURIComponent(slug)}`);
      return;
    }
    res.redirect(302, "/");
  });
  app.get("/api/health", (req, res) => {
    res.json({
      ok: true,
      service: "voices-of-the-himalayan-railway",
      protocol: req.protocol,
      host: req.get("host"),
      hasGeminiKey: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
      )
    });
  });
  app.post("/api/story/generate", async (req, res) => {
    try {
      const body = req.body;
      const stationName = (body.stationName ?? "Ghum Station").trim().slice(0, 100);
      const elevationMeters = Number(body.elevationMeters) || 2258;
      const prompt = (body.prompt ?? "").trim().slice(0, 600);
      const perspective = (body.perspective ?? "Railway Worker").trim();
      const language = (body.language ?? "English").trim();
      const targetLanguageGuide = LANGUAGE_GUIDANCE[language] ?? LANGUAGE_GUIDANCE.English;
      if (!prompt) {
        res.status(400).json({ error: "Please enter a topic or question to generate a story." });
        return;
      }
      const ai = getAiClient();
      const parsed = await generateTextWithFallback(ai, (model) => ({
        model,
        contents: `Station: ${stationName} (${elevationMeters} m above sea level).
Speaker perspective: ${perspective}.
Target Language: ${targetLanguageGuide}.
Listener request: ${prompt}`,
        config: {
          systemInstruction: "You are the oral-history curator for the Darjeeling Himalayan Railway (DHR), a UNESCO World Heritage 2ft narrow-gauge mountain railway opened in 1881. Craft deeply human, historically grounded, emotionally resonant spoken audio stories from the perspective of railway workers or Darjeeling locals. Keep the spoken transcript concise (120-165 words) so it sounds natural when read aloud. Write ALL returned fields strictly in the requested Target Language.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              narratorName: { type: Type.STRING },
              narratorRole: { type: Type.STRING },
              transcript: { type: Type.STRING },
              historicalNote: { type: Type.STRING }
            },
            required: [
              "title",
              "narratorName",
              "narratorRole",
              "transcript",
              "historicalNote"
            ]
          }
        }
      }));
      res.json(parsed);
    } catch (err) {
      const { status, message } = parseErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });
  app.post("/api/story/translate", async (req, res) => {
    try {
      const body = req.body;
      const storyId = (body.storyId ?? "").trim();
      const targetLanguage = (body.targetLanguage ?? "English").trim();
      const guide = LANGUAGE_GUIDANCE[targetLanguage];
      if (!guide) {
        res.status(400).json({ error: "Unsupported target language." });
        return;
      }
      if (!body.transcript || !body.title) {
        res.status(400).json({ error: "Story content is required for translation." });
        return;
      }
      const cacheKey = `${storyId}|${targetLanguage}`;
      const cached = translationCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
      const ai = getAiClient();
      const parsed = await generateTextWithFallback(ai, (model) => ({
        model,
        contents: `Translate this Darjeeling Himalayan Railway oral-history entry faithfully into ${guide}. Preserve proper nouns (DHR, Ghum, Kurseong, Tindharia, Batasia Loop, Kanchenjunga, Curzon) naturally in the target script.

Title: ${body.title}
Subtitle: ${body.subtitle ?? ""}
Narrator Role: ${body.narratorRole ?? ""}
Transcript: ${body.transcript}
Historical Note: ${body.historicalNote ?? ""}`,
        config: {
          systemInstruction: "You are a literary cultural translator specializing in Darjeeling Himalayan heritage across English, Nepali, Bengali, Hindi, Tibetan (\u0F56\u0F7C\u0F51\u0F0B\u0F66\u0F90\u0F51), and Lepcha (\u1C1B\u1C29\u1C35\u1C1B\u1C27\u1C35). Preserve the spoken rhythm, emotional warmth, and historical accuracy.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              narratorRole: { type: Type.STRING },
              transcript: { type: Type.STRING },
              historicalNote: { type: Type.STRING }
            },
            required: [
              "title",
              "subtitle",
              "narratorRole",
              "transcript",
              "historicalNote"
            ]
          }
        }
      }));
      setTranslationCache(cacheKey, parsed);
      res.json(parsed);
    } catch (err) {
      const { status, message } = parseErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });
  app.post("/api/audio/narrate", async (req, res) => {
    try {
      const body = req.body;
      const allowedVoices = /* @__PURE__ */ new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);
      const voiceName = body.voiceName && allowedVoices.has(body.voiceName) ? body.voiceName : "Charon";
      const language = body.language ?? "English";
      const emotionStyle = EMOTION_STYLE_MAP[body.emotion ?? "nostalgic"] ?? EMOTION_STYLE_MAP.nostalgic;
      const langHint = LANGUAGE_SPEECH_HINT[language] ?? LANGUAGE_SPEECH_HINT.English;
      const customStyle = (body.style ?? "").trim().slice(0, 160);
      const composedStyle = `${langHint} ${emotionStyle}. ${customStyle}`.trim();
      const dialogueLines = Array.isArray(body.dialogueLines) ? body.dialogueLines.filter((d) => d.speaker && d.line) : [];
      if (dialogueLines.length === 2) {
        const cacheKey2 = `dialogue|${language}|${body.emotion ?? "nostalgic"}|${JSON.stringify(dialogueLines)}`;
        const cached2 = audioCache.get(cacheKey2);
        if (cached2) {
          res.json({ audioBase64: cached2, mimeType: "audio/wav", cached: true });
          return;
        }
        const ai2 = getAiClient();
        let base64Audio2;
        const ttsModels2 = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];
        let lastDialogueErr;
        for (const ttsModel of ttsModels2) {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const response = await ai2.models.generateContent({
                model: ttsModel,
                contents: [
                  {
                    role: "user",
                    parts: dialogueLines.map((d) => ({
                      text: `${d.speaker}: ${d.line.slice(0, 1500)}`,
                      speechMetadata: {
                        speaker: d.speaker,
                        style: `${langHint} ${emotionStyle}. ${d.style ?? ""}`.trim()
                      }
                    }))
                  }
                ],
                config: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    multiSpeakerVoiceConfig: {
                      speakerVoiceConfigs: [
                        {
                          speaker: dialogueLines[0].speaker,
                          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } }
                        },
                        {
                          speaker: dialogueLines[1].speaker,
                          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } }
                        }
                      ]
                    }
                  }
                }
              });
              base64Audio2 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
              if (base64Audio2) break;
            } catch (err) {
              lastDialogueErr = err;
              if (!isFallbackEligibleError(err)) throw err;
              if (isTransientError(err)) {
                await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
              } else {
                break;
              }
            }
          }
          if (base64Audio2) break;
        }
        if (!base64Audio2) {
          if (lastDialogueErr) throw lastDialogueErr;
          res.status(502).json({ error: "Audio model returned an empty audio stream." });
          return;
        }
        setAudioCache(cacheKey2, base64Audio2);
        res.json({ audioBase64: base64Audio2, mimeType: "audio/wav", cached: false });
        return;
      }
      const text = (body.text ?? "").trim().slice(0, 3500);
      if (!text) {
        res.status(400).json({ error: "Text transcript is required for audio narration." });
        return;
      }
      const cacheKey = `single|${language}|${body.emotion ?? "nostalgic"}|${voiceName}|${text}`;
      const cached = audioCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: "audio/wav", cached: true });
        return;
      }
      const ai = getAiClient();
      let base64Audio;
      const ttsModels = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"];
      let lastTtsErr;
      for (const ttsModel of ttsModels) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const response = await ai.models.generateContent({
              model: ttsModel,
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text,
                      speechMetadata: {
                        style: composedStyle
                      }
                    }
                  ]
                }
              ],
              config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName }
                  }
                }
              }
            });
            base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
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
        res.status(502).json({ error: "Audio model returned an empty audio stream." });
        return;
      }
      setAudioCache(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType: "audio/wav", cached: false });
    } catch (err) {
      const { status, message } = parseErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });
  app.post("/api/fact-check", async (req, res) => {
    try {
      const body = req.body;
      const claim = (body.claim ?? "").trim().slice(0, 500);
      const stationName = (body.stationName ?? "").trim().slice(0, 100);
      const language = (body.language ?? "English").trim();
      const targetLanguageGuide = LANGUAGE_GUIDANCE[language] ?? LANGUAGE_GUIDANCE.English;
      if (!claim) {
        res.status(400).json({ error: "Please enter a DHR historical claim or question to verify." });
        return;
      }
      const ai = getAiClient();
      const promptText = `Verify this claim or question about the Darjeeling Himalayan Railway (DHR) and its stations, locomotives, dates, or elevation records.
${stationName ? `Station context: ${stationName}.` : ""}
Respond in Target Language: ${targetLanguageGuide}.
Claim to fact-check: "${claim}"

Return a JSON object with exact keys:
- "verdict": strictly one of "Verified", "Partially Accurate", "Needs Context", or "Inaccurate" (always keep this enum value in English)
- "verdictLabel": natural translated label for the verdict in the Target Language
- "summary": one crisp sentence stating the ruling in the Target Language
- "explanation": 2 to 4 historically precise sentences citing verified dates, elevations, locomotive classes, or engineering facts in the Target Language
- "correctedFact": concise verified takeaway statement in the Target Language`;
      const systemInstruction = "You are the historical fact-checker for the Darjeeling Himalayan Railway Archive (UNESCO World Heritage Site Ref. 944, opened 1881, 2 ft / 610 mm narrow gauge, Ghum at 2,258 m, Batasia Loop opened 1919, B-Class 0-4-0ST saddle-tank steam locomotives). Be accurate, fair, and cite verified railway facts.";
      const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
      let parsed = null;
      let rawChunks = [];
      let searchQueries = [];
      let lastError;
      let searchUnavailable = false;
      for (const model of models) {
        const strategies = searchUnavailable ? [{ useSearch: false, useSchema: true }] : [
          { useSearch: true, useSchema: true },
          { useSearch: false, useSchema: true }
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
                  ...strategy.useSearch ? { tools: [{ googleSearch: {} }] } : {},
                  ...strategy.useSchema ? {
                    responseMimeType: "application/json",
                    responseSchema: {
                      type: Type.OBJECT,
                      properties: {
                        verdict: { type: Type.STRING },
                        verdictLabel: { type: Type.STRING },
                        summary: { type: Type.STRING },
                        explanation: { type: Type.STRING },
                        correctedFact: { type: Type.STRING }
                      },
                      required: [
                        "verdict",
                        "verdictLabel",
                        "summary",
                        "explanation",
                        "correctedFact"
                      ]
                    }
                  } : {}
                }
              });
              const rawText = (response.text ?? "").trim();
              const jsonMatch = rawText.match(/\{[\s\S]*\}/);
              const cleanedJson = (jsonMatch ? jsonMatch[0] : rawText).replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
              parsed = JSON.parse(cleanedJson);
              const metadata = response.candidates?.[0]?.groundingMetadata;
              if (Array.isArray(metadata?.groundingChunks)) {
                rawChunks = metadata.groundingChunks;
              }
              if (Array.isArray(metadata?.webSearchQueries)) {
                searchQueries = metadata.webSearchQueries.filter(
                  (q) => typeof q === "string" && q.length > 0
                );
              }
              break;
            } catch (err) {
              lastError = err;
              const msg = err instanceof Error ? err.message : String(err);
              if (strategy.useSearch) {
                if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
                  searchUnavailable = true;
                  break;
                }
                if (msg.includes("400") || msg.includes("INVALID_ARGUMENT") || msg.includes("Json")) {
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
        throw lastError ?? new Error("Fact check failed to produce a verdict.");
      }
      const allowedVerdicts = /* @__PURE__ */ new Set([
        "Verified",
        "Partially Accurate",
        "Needs Context",
        "Inaccurate"
      ]);
      const verdict = allowedVerdicts.has(parsed.verdict ?? "") ? parsed.verdict : "Needs Context";
      const seenUrls = /* @__PURE__ */ new Set();
      const sources = [];
      for (const chunk of rawChunks) {
        const uri = chunk?.web?.uri?.trim();
        const title = (chunk?.web?.title ?? "").trim();
        if (!uri || seenUrls.has(uri)) continue;
        try {
          const parsedUrl = new URL(uri);
          if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
            seenUrls.add(uri);
            sources.push({
              title: title || parsedUrl.hostname,
              uri: parsedUrl.toString()
            });
          }
        } catch {
        }
        if (sources.length >= 5) break;
      }
      res.json({
        verdict,
        verdictLabel: parsed.verdictLabel || verdict,
        summary: parsed.summary || "",
        explanation: parsed.explanation || "",
        correctedFact: parsed.correctedFact || "",
        sources,
        searchQueries
      });
    } catch (err) {
      const { status, message } = parseErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });
  if (!IS_PROD) {
    if (!process.env.DISABLE_HMR && process.env.ENABLE_HMR !== "true") {
      process.env.DISABLE_HMR = "true";
    }
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        ws: hmrDisabled ? false : void 0
      },
      appType: "spa"
    });
    if (hmrDisabled) {
      app.get("/@vite/client", async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest("/@vite/client");
          if (!transformed) {
            next();
            return;
          }
          const safeClientCode = transformed.code.replace(
            "transport.connect(createHMRHandler(handleMessage));",
            "/* HMR disabled: WebSocket transport disabled */"
          ).replace(
            "setupForwardConsoleHandler(transport, forwardConsole);",
            ""
          ).replace(
            'throw new SendBeforeConnectError("send was called before connect")',
            "return"
          ).replace(
            'throw new SendBeforeConnectError("invoke was called before connect")',
            "return void 0"
          ).replace(
            "ws.send(JSON.stringify(data));",
            "if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));"
          );
          res.setHeader("Content-Type", "application/javascript; charset=utf-8");
          res.setHeader("Cache-Control", "no-cache");
          res.send(safeClientCode);
        } catch (err) {
          next(err);
        }
      });
    }
    app.use(vite.middlewares);
    app.get("*", async (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/qr/") || req.path.startsWith("/station/")) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), "index.html");
        let html = fs.readFileSync(indexPath, "utf-8");
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.setHeader("Content-Type", "text/html");
        res.send(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(import.meta.dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Voices of the Himalayan Railway running on http://0.0.0.0:${PORT}`
    );
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
