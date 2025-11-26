
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AIExplanation } from '../types';

export class GeminiService {
  private client: GoogleGenAI;

  constructor() {
    // API key is strictly sourced from environment variables as per requirements
    this.client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async explainCommand(command: string, context: string): Promise<AIExplanation> {
    const prompt = `
      Jesteś ekspertem Linux i interaktywnym tutorem.
      Użytkownik wpisał komendę: "${command}"
      Kontekst (obecna ścieżka/lekcja): ${context}
      
      Wyjaśnij tę komendę w formacie JSON.
      Odpowiadaj ZAWSZE w języku POLSKIM.
      
      Wymagam szczegółowego rozbicia na flagi (argumenty) i różne scenariusze użycia.

      Oczekiwany format JSON:
      {
        "explanation": "krótkie, jasne wyjaśnienie co robi komenda",
        "syntax": "podstawowa składnia np. ls [opcje] [plik]",
        "flags": [
           { "flag": "-a", "description": "krótki opis co robi ta flaga" },
           { "flag": "--help", "description": "wyświetla pomoc" }
        ],
        "scenarios": [
           { "description": "Użycie podstawowe", "output": "przykładowy output terminala" },
           { "description": "Użycie z flagą X", "output": "inny przykładowy output" }
        ],
        "tips": ["porada 1", "porada 2"],
        "nextStep": "sugestia co zrobić dalej",
        "relatedCommands": ["komenda1", "komenda2"]
      }
      
      Nie używaj markdown w JSON. Zwróć tylko czysty JSON.
    `;

    try {
      const response: GenerateContentResponse = await this.client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });
      
      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      return JSON.parse(text) as AIExplanation;
    } catch (error) {
      console.error("Gemini API Error:", error);
      // Fallback response in case of API error
      return {
        explanation: "Przepraszam, nie udało się połączyć z usługą AI. Spróbuj ponownie później.",
        tips: ["Sprawdź połączenie internetowe", "Spróbuj odświeżyć stronę"]
      };
    }
  }
}

export const geminiService = new GeminiService();
