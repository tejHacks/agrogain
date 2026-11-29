/**
 * Crop disease detection.
 *
 * Today AgroGain diagnoses from the symptoms the farmer ticks, matched against
 * the disease library. To add photo AI, deploy a model behind an HTTPS endpoint
 * and set EXPO_PUBLIC_DETECT_URL. It receives { crop, symptoms, image (base64) }
 * and must return { diseaseId, confidence } using ids from data/diseases.ts.
 * Never put a model provider's secret API key in the app itself: call your own
 * server, which holds the key.
 */
import { matchDiseases, type CropId } from '@/data/diseases';

export interface Detection {
  diseaseId?: string;
  confidence: number;
  method: 'symptoms' | 'photo-ai';
  alternatives: { diseaseId: string; confidence: number }[];
}

const ENDPOINT = process.env.EXPO_PUBLIC_DETECT_URL;

export async function detect(crop: CropId, symptoms: string[], imageBase64?: string): Promise<Detection> {
  if (ENDPOINT && imageBase64) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crop, symptoms, image: imageBase64 }),
      });
      if (res.ok) {
        const data = (await res.json()) as { diseaseId?: string; confidence?: number };
        if (data.diseaseId) return { diseaseId: data.diseaseId, confidence: data.confidence ?? 0.5, method: 'photo-ai', alternatives: [] };
      }
    } catch {
      // fall back to symptoms below
    }
  }
  const matches = matchDiseases(crop, symptoms);
  return {
    diseaseId: matches[0]?.disease.id,
    confidence: matches[0]?.confidence ?? 0,
    method: 'symptoms',
    alternatives: matches.slice(1, 3).map((m) => ({ diseaseId: m.disease.id, confidence: m.confidence })),
  };
}
