/**
 * lib/embeddings.ts
 *
 * Calls HuggingFace Inference API to generate a 384-dim vector
 * using sentence-transformers/all-MiniLM-L6-v2.
 *
 * Handles free-tier quirks:
 *  - 503 "model is loading"  → waits estimated_time then retries
 *  - 429 rate limit          → exponential backoff
 *  - Network timeouts        → exponential backoff
 *
 * Max 3 retries with delays: 1s → 2s → 4s
 */

const HF_MODEL = "sentence-transformers/all-MiniLM-L6-v2";
const HF_API_URL = `https://api-inference.huggingface.co/pipeline/feature-extraction/${HF_MODEL}`;

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;   // 1 second base
const REQUEST_TIMEOUT_MS = 35000; // 35s — accounts for cold start

// ─── Types ────────────────────────────────────────────────────────────────────

interface HFLoadingResponse {
  error: string;
  estimated_time: number;
}

class EmbeddingError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly retries?: number
  ) {
    super(message);
    this.name = "EmbeddingError";
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns a promise that resolves after `ms` milliseconds. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Exponential backoff delay: attempt 0→1s, 1→2s, 2→4s */
function backoffDelay(attempt: number): number {
  return BASE_DELAY_MS * Math.pow(2, attempt);
}

// ─── Core fetch with retry/backoff ────────────────────────────────────────────

async function fetchEmbeddingWithRetry(
  text: string,
  attempt = 0
): Promise<number[]> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;

  if (!apiKey) {
    throw new EmbeddingError(
      "HUGGINGFACE_API_KEY is not set in environment variables"
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // ── 503: Model is loading (free tier cold start) ──────────────────────────
    if (response.status === 503) {
      if (attempt >= MAX_RETRIES) {
        throw new EmbeddingError(
          `HuggingFace model still loading after ${MAX_RETRIES} retries`,
          503,
          attempt
        );
      }

      let waitMs = backoffDelay(attempt);

      try {
        const body = (await response.json()) as HFLoadingResponse;
        if (body.estimated_time && body.estimated_time > 0) {
          // Use HF's own estimate + small buffer (capped at 25s)
          waitMs = Math.min(body.estimated_time * 1000 + 500, 25000);
          console.log(
            `[embeddings] Model loading — waiting ${Math.round(waitMs / 1000)}s (attempt ${attempt + 1}/${MAX_RETRIES})`
          );
        }
      } catch {
        // JSON parse failed — use backoff delay
      }

      await sleep(waitMs);
      return fetchEmbeddingWithRetry(text, attempt + 1);
    }

    // ── 429: Rate limited ─────────────────────────────────────────────────────
    if (response.status === 429) {
      if (attempt >= MAX_RETRIES) {
        throw new EmbeddingError(
          `HuggingFace rate limit exceeded after ${MAX_RETRIES} retries`,
          429,
          attempt
        );
      }

      const delay = backoffDelay(attempt);
      console.log(
        `[embeddings] Rate limited — retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_RETRIES})`
      );
      await sleep(delay);
      return fetchEmbeddingWithRetry(text, attempt + 1);
    }

    // ── Other non-200 responses ───────────────────────────────────────────────
    if (!response.ok) {
      const errorText = await response.text().catch(() => "unknown error");
      throw new EmbeddingError(
        `HuggingFace API error ${response.status}: ${errorText}`,
        response.status,
        attempt
      );
    }

    // ── Success ───────────────────────────────────────────────────────────────
    const data = (await response.json()) as number[] | number[][];

    // API returns [[...384 floats...]] for pipeline/feature-extraction
    // or [...384 floats...] depending on input format
    if (Array.isArray(data[0])) {
      const vector = data[0] as number[];
      validateVector(vector);
      return vector;
    }

    const vector = data as number[];
    validateVector(vector);
    return vector;
  } catch (err) {
    clearTimeout(timeoutId);

    // Re-throw our own errors immediately
    if (err instanceof EmbeddingError) throw err;

    // Network / abort errors — retry with backoff
    if (attempt < MAX_RETRIES) {
      const delay = backoffDelay(attempt);
      const reason =
        err instanceof Error && err.name === "AbortError"
          ? "timeout"
          : "network error";

      console.warn(
        `[embeddings] ${reason} — retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_RETRIES})`
      );
      await sleep(delay);
      return fetchEmbeddingWithRetry(text, attempt + 1);
    }

    throw new EmbeddingError(
      `Embedding request failed after ${MAX_RETRIES} retries: ${
        err instanceof Error ? err.message : "unknown"
      }`,
      undefined,
      attempt
    );
  }
}

/** Sanity-check the returned vector is the expected 384-dim shape. */
function validateVector(vector: number[]): void {
  if (!Array.isArray(vector) || vector.length !== 384) {
    throw new EmbeddingError(
      `Expected 384-dim vector, got ${Array.isArray(vector) ? vector.length : typeof vector} dims`
    );
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Generate a 384-dim embedding vector for arbitrary text.
 * Retries automatically on model cold-start or rate-limiting.
 *
 * @throws {EmbeddingError} if all retries are exhausted
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!text || text.trim().length === 0) {
    throw new EmbeddingError("Cannot embed empty text");
  }

  // Truncate to ~500 words to stay within model token limits
  const truncated = text.trim().split(/\s+/).slice(0, 500).join(" ");

  return fetchEmbeddingWithRetry(truncated);
}

/**
 * Build a single embedding-ready string from freelancer profile fields.
 * Combines title + bio + skills + location for rich semantic representation.
 */
export function buildFreelancerText(fields: {
  title: string;
  bio: string;
  skills: string[];
  location?: string;
}): string {
  return [
    fields.title,
    fields.bio,
    `Skills: ${fields.skills.join(", ")}`,
    fields.location ? `Location: ${fields.location}` : "",
  ]
    .filter(Boolean)
    .join(". ");
}

/**
 * Build embedding text from a gig posting.
 */
export function buildGigText(fields: {
  title: string;
  description: string;
  skills: string[];
}): string {
  return [
    fields.title,
    fields.description,
    `Required skills: ${fields.skills.join(", ")}`,
  ]
    .filter(Boolean)
    .join(". ");
}

export { EmbeddingError };
