const SARVAM_API_BASE = "https://api.sarvam.ai";

interface TTSRequest {
  text: string;
  target_language_code: string;
  speaker?: string;
  model?: string;
  pace?: number;
  speech_sample_rate?: string;
  output_audio_codec?: string;
}

interface TTSResponse {
  request_id: string;
  audios: string[]; // base64-encoded audio
}

export interface TTSResult {
  audioBase64: string;
  audioBuffer: Buffer;
}

export async function textToSpeech(
  text: string,
  targetLanguage: string,
  speaker: string = "shubh"
): Promise<TTSResult> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) throw new Error("SARVAM_API_KEY not set");

  const body: TTSRequest = {
    text,
    target_language_code: targetLanguage,
    speaker: speaker.toLowerCase(),
    model: "bulbul:v3",
    pace: 1.0,
    speech_sample_rate: "24000",
    output_audio_codec: "wav",
  };

  const res = await fetch(`${SARVAM_API_BASE}/text-to-speech`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Sarvam TTS error ${res.status}: ${err}`);
  }

  const data: TTSResponse = await res.json();
  const audioBase64 = data.audios[0];
  const audioBuffer = Buffer.from(audioBase64, "base64");

  return { audioBase64, audioBuffer };
}

/**
 * Calculate WAV audio duration from a Buffer.
 * WAV header: bytes 24-27 = sample rate, bytes 40-43 = data chunk size.
 * Duration = dataSize / (sampleRate * numChannels * bitsPerSample / 8)
 */
export function getWavDuration(buffer: Buffer): number {
  if (buffer.length < 44) throw new Error("Invalid WAV: too short");

  const sampleRate = buffer.readUInt32LE(24);
  const byteRate = buffer.readUInt32LE(28);

  // Find the 'data' chunk
  let offset = 12;
  while (offset < buffer.length - 8) {
    const chunkId = buffer.toString("ascii", offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    if (chunkId === "data") {
      return chunkSize / byteRate;
    }
    offset += 8 + chunkSize;
  }

  // Fallback: estimate from total size minus header
  const dataSize = buffer.length - 44;
  return dataSize / byteRate;
}
