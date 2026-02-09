const SARVAM_API_BASE = "https://api.sarvam.ai";

interface TranslateRequest {
  input: string;
  source_language_code: string;
  target_language_code: string;
  mode?: "formal" | "modern-colloquial" | "classic-colloquial" | "code-mixed";
  model?: string;
}

interface TranslateResponse {
  translated_text: string;
  request_id: string;
}

export async function translateText(
  input: string,
  targetLanguage: string,
  options?: { mode?: TranslateRequest["mode"]; sourceLanguage?: string }
): Promise<string> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) throw new Error("SARVAM_API_KEY not set");

  // Skip translation if target is English
  if (targetLanguage === "en-IN") return input;

  const body: TranslateRequest = {
    input,
    source_language_code: options?.sourceLanguage ?? "en-IN",
    target_language_code: targetLanguage,
    mode: options?.mode ?? "modern-colloquial",
    model: "mayura:v1",
  };

  const res = await fetch(`${SARVAM_API_BASE}/translate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Sarvam Translate error ${res.status}: ${err}`);
  }

  const data: TranslateResponse = await res.json();
  return data.translated_text;
}

/**
 * Translate multiple strings in parallel.
 * Returns translations in the same order as inputs.
 */
export async function translateBatch(
  inputs: string[],
  targetLanguage: string,
  options?: { mode?: TranslateRequest["mode"] }
): Promise<string[]> {
  return Promise.all(
    inputs.map((input) => translateText(input, targetLanguage, options))
  );
}
