import { Flashcard, QuizQuestion, WeeklyGoal, GlossaryTerm } from "../types";

async function callAPI(body: Record<string, unknown>) {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }

  return res.json();
}

export class BioLingoService {
  async generateFlashcards(topic: string): Promise<Flashcard[]> {
    return callAPI({ action: "flashcards", topic });
  }

  async generateQuiz(topic: string): Promise<QuizQuestion[]> {
    return callAPI({ action: "quiz", topic });
  }

  async getSyllabusBreakdown(): Promise<WeeklyGoal[]> {
    return callAPI({ action: "syllabus" });
  }

  async getStudyGuide(topic: string): Promise<string> {
    const data = await callAPI({ action: "study-guide", topic });
    return data.text || "No content generated.";
  }

  async askTutor(
    question: string,
    history: { role: "user" | "model"; text: string }[]
  ): Promise<string> {
    const data = await callAPI({ action: "tutor", question, history });
    return data.text || "I'm sorry, I couldn't process that.";
  }

  async getGlossary(): Promise<GlossaryTerm[]> {
    return callAPI({ action: "glossary" });
  }

  async getDeepLearningContent(topic: string): Promise<string> {
    const data = await callAPI({ action: "deep-learn", topic });
    return data.text || "No content generated.";
  }

  async getFullSyllabusStructure(): Promise<
    { chapter: string; subtopics: string[] }[]
  > {
    return [
      {
        chapter: "1. Begriffe und Größen",
        subtopics: [
          "1.1. Gesetze, Regeln, Modelle und Theorien",
          "1.2. Stöchiometrie",
          "1.3. Kernchemie und Entstehung der Elemente",
          "1.4. Atombau",
          "1.5. Das Periodensystem der Elemente (PSE)",
          "1.6. Chemische Bindungen",
          "1.7. Protonen und Elektronenübertragungsreaktionen",
          "1.8. Funktionelle Gruppen und Trivialnamen",
          "1.9. Biomoleküle - Kohlenhydrate",
          "1.10. Biomoleküle - Lipide",
          "1.11. Biomoleküle - Proteine",
          "1.12. Biomoleküle - Nukleinsäuren",
        ],
      },
      {
        chapter: "2. Die Struktur der Zelle",
        subtopics: [
          "2.1. Prokaryotische und Eukaryotische Zellen",
          "2.2. Kompartimente eukaryotischer Zellen",
          "2.3. Zell-Zell-Kommunikation",
        ],
      },
      {
        chapter: "3. Evolution",
        subtopics: [
          "3.1. Wegbereiter der Evolutionstheorie",
          "3.2. Über die Entstehung der Arten",
          "3.3. Wissenschaftliche Argumente für die Evolutionstheorie",
          "3.4. Stammbäume",
        ],
      },
      {
        chapter: "4. Phylogenie",
        subtopics: [
          "4.1. Phylogenie und die Beziehung zu Verwandtschaftsverhältnissen",
          "4.2. Die Rekonstruktion der Evolution",
          "4.3. Molekularbiologie, Genetik und andere neuere Entwicklungen",
        ],
      },
      {
        chapter: "5. Blütenpflanzen",
        subtopics: [
          "5.1. Aufbau und Funktion",
          "5.2. Pflanzenwachstum",
          "5.3. Morphogenese und die Molekularbiologie",
        ],
      },
      {
        chapter: "6. Tierische Form und Funktion",
        subtopics: [
          "6.1. Grundlagen",
          "6.2. Regulation des inneren Milieus",
          "6.3. Thermoregulation",
          "6.4. Energiebedarf in Abhängigkeit bestimmter Parameter",
        ],
      },
      {
        chapter: "7. Die Ernährung der Tiere",
        subtopics: [
          "7.1. Nährstoffe",
          "7.2. Organe zur Nahrungsverarbeitung bei Säugern",
          "7.3. Evolutionäre Anpassungen an Ernährungsformen",
          "7.4. Energiehaushalt",
        ],
      },
      {
        chapter: "8. Ökologie",
        subtopics: [
          "8.1. Ökologie und ihre Verbindungen mit anderen Disziplinen",
          "8.2. Wechselwirkung von Organismen mit ihrer Umwelt",
          "8.3. Aquatische Biome",
          "8.4. Terrestrische Biome",
        ],
      },
      {
        chapter: "9. Zellzyklus & Genetik",
        subtopics: ["9.1. Der Zellzyklus", "9.2. Genetik"],
      },
    ];
  }
}
