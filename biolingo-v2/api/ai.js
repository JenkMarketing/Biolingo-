import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const HAIKU = 'claude-haiku-4-5-20251001';
const SONNET = 'claude-sonnet-4-20250514';

const FAST_MODEL = SONNET;
const SMART_MODEL = SONNET;

const SYLLABUS_CONTEXT = `
Austrian Biology Syllabus (Grundlagen der Biologie) - Comprehensive Topics:
1. Begriffe und Größen (Gesetze, Regeln, Modelle, Theorien, Stöchiometrie, Kernchemie, Atombau, PSE, Ionisierungsenergie, Elektronegativität, Chemische Bindungen, Säuren/Basen, Redox, Funktionelle Gruppen, Biomoleküle: Kohlenhydrate, Lipide, Proteine, Nukleinsäuren)
2. Die Struktur der Zelle (Prokaryoten/Eukaryoten, Domänen, Zellorganellen: Kern, Endomembransystem, Ribosomen, Mitochondrien, Chloroplasten, Peroxisomen, Cytoskelett, Zell-Zell-Kommunikation)
3. Evolution (Lamarck, Darwin, Natürliche Selektion, Fossilbelege, Homologien, Stammbäume, Konvergente Evolution)
4. Phylogenie (Nomenklatur, Klassifikation, Kladistik, Molekularbiologie)
5. Blütenpflanzen (Grundorgane, Gewebe, Primäres/Sekundäres Wachstum, Morphogenese, Musterbildung)
6. Tierische Form und Funktion (Gewebe, Koordination, Homöostase, Thermoregulation, Energiebedarf, Torpor)
7. Die Ernährung der Tiere (Nährstoffe, Verdauungsstadien, Organe: Mund, Magen, Darm, Evolutionäre Anpassungen)
8. Ökologie (Biotische/Abiotische Faktoren, Klima, Aquatische/Terrestrische Biome)
9. Zellzyklus & Genetik (Mitose, Meiose, Mendel'sche Vererbungslehre, Chromosomensätze)
`;

const HARDCODED_GLOSSARY = [
  { termDE: "Zelle", termEN: "Cell", definitionDE: "Die kleinste funktionelle Einheit des Lebens.", definitionEN: "The smallest functional unit of life." },
  { termDE: "Mitose", termEN: "Mitosis", definitionDE: "Kernteilung mit zwei genetisch identischen Tochterkernen.", definitionEN: "Nuclear division producing two genetically identical daughter nuclei." },
  { termDE: "Meiose", termEN: "Meiosis", definitionDE: "Reduktionszeilung zur Bildung haploider Gameten.", definitionEN: "Reduction division producing haploid gametes." },
  { termDE: "DNA", termEN: "DNA", definitionDE: "Doppelsträngiges Makromolekül mit genetischer Information.", definitionEN: "Double-stranded macromolecule carrying genetic information." },
  { termDE: "Enzym", termEN: "Enzyme", definitionDE: "Biokatalysator, der Reaktionen beschleunigt.", definitionEN: "Biocatalyst that accelerates biochemical reactions." },
  { termDE: "Homöostase", termEN: "Homeostasis", definitionDE: "Aufrechterhaltung eines stabilen inneren Milieus.", definitionEN: "Maintenance of a stable internal environment." },
  { termDE: "Photosynthese", termEN: "Photosynthesis", definitionDE: "Umwandlung von Lichtenergie in chemische Energie in Chloroplasten.", definitionEN: "Conversion of light energy into chemical energy in chloroplasts." },
  { termDE: "Natürliche Selektion", termEN: "Natural Selection", definitionDE: "Evolutionsmechanismus nach Darwin.", definitionEN: "Darwinian evolutionary mechanism." },
  { termDE: "Prokaryot", termEN: "Prokaryote", definitionDE: "Organismus ohne membranumschlossenen Zellkern.", definitionEN: "Organism without a membrane-bound nucleus." },
  { termDE: "Eukaryot", termEN: "Eukaryote", definitionDE: "Organismus mit membranumschlossenem Zellkern.", definitionEN: "Organism with membrane-bound nucleus." },
  { termDE: "Ribosom", termEN: "Ribosome", definitionDE: "Zellorganell für Proteinbiosynthese.", definitionEN: "Organelle for protein biosynthesis." },
  { termDE: "Mitochondrium", termEN: "Mitochondrion", definitionDE: "Kraftwerk der Zelle, ATP-Produktion.", definitionEN: "Powerhouse of the cell, ATP production." },
  { termDE: "Chloroplast", termEN: "Chloroplast", definitionDE: "Organell für Photosynthese in Pflanzenzellen.", definitionEN: "Organelle for photosynthesis in plant cells." },
  { termDE: "Ionenbindung", termEN: "Ionic bond", definitionDE: "Bindung durch elektrostatische Anziehung.", definitionEN: "Bond through electrostatic attraction." },
  { termDE: "Kovalente Bindung", termEN: "Covalent bond", definitionDE: "Bindung durch gemeinsame Elektronenpaare.", definitionEN: "Bond through shared electron pairs." },
  { termDE: "Lipid", termEN: "Lipid", definitionDE: "Hydrophobe Biomoleküle inkl. Fette und Phospholipide.", definitionEN: "Hydrophobic biomolecules including fats and phospholipids." },
  { termDE: "Protein", termEN: "Protein", definitionDE: "Makromolekül aus Aminosäuren mit vielfältigen Funktionen.", definitionEN: "Macromolecule of amino acids with diverse functions." },
  { termDE: "Ökosystem", termEN: "Ecosystem", definitionDE: "Einheit aus Lebewesen und Lebensraum.", definitionEN: "Unit of living organisms and habitat." },
  { termDE: "Homologie", termEN: "Homology", definitionDE: "Ähnlichkeit aufgrund gemeinsamer Abstammung.", definitionEN: "Similarity due to common ancestry." },
  { termDE: "Mendel'sche Regeln", termEN: "Mendel's Laws", definitionDE: "Grundgesetze der Vererbung.", definitionEN: "Foundational laws of inheritance." },
];

async function callClaude(systemPrompt, userPrompt, jsonMode = false, model = SMART_MODEL) {
  const response = await client.messages.create({
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  if (jsonMode) {
    const m = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    return JSON.parse(m ? m[1].trim() : text.trim());
  }
  return text;
}

async function callClaudeChat(systemPrompt, messages) {
  const response = await client.messages.create({
    model: SMART_MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages,
  });
  return response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { action, topic, question, history } = req.body;
  try {
    switch (action) {
      case 'flashcards': {
        const data = await callClaude(
          `You are a biology education expert for the Austrian StEOP exam. Context: ${SYLLABUS_CONTEXT}`,
          `Generate 5 biology flashcards for "${topic}". Respond ONLY with a JSON array of objects with keys: termDE, termEN, definitionDE, definitionEN. No markdown fences.`,
          true, FAST_MODEL
        );
        return res.json(data.map((c) => ({ ...c, level: 1 })));
      }
      case 'quiz': {
        const data = await callClaude(
          `You are a biology quiz master for the Austrian StEOP exam. Context: ${SYLLABUS_CONTEXT}`,
          `Generate 5 MCQ for "${topic}". 4 options each. Respond ONLY with JSON array: {questionDE, questionEN, optionsDE: string[], optionsEN: string[], correctIndex: 0-3, explanationDE, explanationEN}. No markdown fences.`,
          true, FAST_MODEL
        );
        return res.json(data);
      }
      case 'syllabus': {
        const data = await callClaude(
          `You are a biology curriculum planner. Context: ${SYLLABUS_CONTEXT}`,
          `Break down the Austrian biology syllabus into a 12-week study plan covering all 9 chapters. Respond ONLY with JSON array of 12 objects: {week, topicDE, topicEN, detailsDE: string[], detailsEN: string[]}. No markdown fences.`,
          true, FAST_MODEL
        );
        return res.json(data.map((g) => ({ ...g, completed: false })));
      }
      case 'study-guide': {
        const text = await callClaude(
          `You are a biology professor. Context: ${SYLLABUS_CONTEXT}`,
          `Create a study guide for "${topic}". Include key concepts, German/English terms, a "Did you know?" section, and exam summary. Format in Markdown.`
        );
        return res.json({ text });
      }
      case 'tutor': {
        const msgs = (history || []).map((h) => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.text }));
        msgs.push({ role: 'user', content: question });
        const text = await callClaudeChat(
          `You are a Biology Tutor for Austrian StEOP students. Context: ${SYLLABUS_CONTEXT}. Use German and English terms. Be encouraging.`,
          msgs
        );
        return res.json({ text });
      }
      case 'glossary': return res.json(HARDCODED_GLOSSARY);
      case 'deep-learn': {
        const text = await callClaude(
          `You are a biology professor. Context: ${SYLLABUS_CONTEXT}`,
          `Provide a DEEP explanation for "${topic}" from the Austrian StEOP syllabus. Include mechanisms, definitions, history, Austrian terminology, examples, and 3 Mastery Check questions. Use Markdown with German and English terms.`
        );
        return res.json({ text });
      }
      default: return res.status(400).json({ error: 'Unknown action' });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'AI request failed', details: error.message });
  }
}
