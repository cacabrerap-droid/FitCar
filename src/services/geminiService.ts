import type { AIAnalysis } from '../types';

const MODEL = 'gemini-2.5-flash';

function extractJSON(text: string): any {
  const fenced = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
  const candidate = (fenced ? fenced[1] : text).trim();
  return JSON.parse(candidate);
}

class GeminiService {
  private apiKey = '';

  setApiKey(key: string) {
    this.apiKey = key;
  }

  getApiKey(): string {
    return this.apiKey;
  }

  private async post(parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Falta la API Key de Gemini. Configúrala en Ajustes.');
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
        }),
      },
    );
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      throw new Error(`Error de Gemini (${res.status}): ${err}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  async analyzeImage(base64: string, mimeType: string, context: string): Promise<AIAnalysis> {
    const prompt = `Eres un nutricionista experto. Analiza esta foto de comida junto al contexto: "${context}". Devuelve ESTRICTAMENTE JSON (sin markdown) con esta forma: { ingredients: [{ name, grams, calories, protein, carbs, fat, fiber?, sugar?, sodium?, saturatedFat? }], totals: { calories, protein, carbs, fat }, notes?: string }. Estima gramos por ingrediente y sus valores nutricionales aproximados. Responde solo el JSON.`;
    const text = await this.post([{ text: prompt }, { inlineData: { mimeType, data: base64 } }]);
    return extractJSON(text);
  }

  async analyzeText(text: string): Promise<AIAnalysis> {
    const prompt = `Eres un nutricionista experto. Desglosa esta comida: "${text}". Devuelve ESTRICTAMENTE JSON (sin markdown) con: { ingredients: [{ name, grams, calories, protein, carbs, fat, fiber?, sugar?, sodium?, saturatedFat? }], totals: { calories, protein, carbs, fat }, notes?: string }. Si algo no es claro, estima razonablemente. Responde solo el JSON.`;
    const t = await this.post([{ text: prompt }]);
    return extractJSON(t);
  }

  async analyzeNutritionLabel(base64: string, mimeType: string): Promise<AIAnalysis> {
    const prompt = `Extrae la tabla nutricional de esta imagen del envase. Devuelve ESTRICTAMENTE JSON (sin markdown): { ingredients: [{ name, grams, calories, protein, carbs, fat, fiber?, sugar?, sodium?, saturatedFat? }], totals: { calories, protein, carbs, fat }, servingSize?: string, notes?: string }. Usa el tamaño de la porción como gramos. Responde solo el JSON.`;
    const text = await this.post([{ text: prompt }, { inlineData: { mimeType, data: base64 } }]);
    return extractJSON(text);
  }
}

export const geminiService = new GeminiService();
