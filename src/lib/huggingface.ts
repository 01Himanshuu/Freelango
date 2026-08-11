/**
 * HuggingFace Inference API — sentence-transformers/all-MiniLM-L6-v2
 * Generates a 384-dimensional embedding vector from text.
 */
import axios from "axios";

const HF_API_URL =
  "https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2";

const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;

if (!HF_API_KEY) {
  console.warn(
    "[huggingface] HUGGINGFACE_API_KEY not set — embeddings will fail"
  );
}

/**
 * Generate a 384-dim embedding vector for the given text.
 * Combines multiple fields into one string for richer semantic representation.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!HF_API_KEY) {
    throw new Error("HUGGINGFACE_API_KEY is not configured in .env.local");
  }

  const response = await axios.post<number[] | number[][]>(
    HF_API_URL,
    { inputs: text },
    {
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 30000, // 30s — model may need warm-up
    }
  );

  const data = response.data;

  // HuggingFace returns [[...]] for batch or [...] for single input
  if (Array.isArray(data[0])) {
    return data[0] as number[];
  }

  return data as number[];
}

/**
 * Build a single text string from freelancer profile fields
 * for embedding generation.
 */
export function buildFreelancerEmbeddingText(fields: {
  bio: string;
  skills: string[];
  location?: string;
  title?: string;
}): string {
  const parts = [
    fields.title ?? "",
    fields.bio,
    fields.skills.join(", "),
    fields.location ?? "",
  ].filter(Boolean);

  return parts.join(". ");
}
