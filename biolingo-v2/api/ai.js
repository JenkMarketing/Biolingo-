import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const HAIKU = 'claude-haiku-4-5-20251001';
const SONNET = 'claude-sonnet-4-20250514';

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
  { termDE: "Zelle", termEN: "Cell", definitionDE: "Die kleinste funktionelle Einheit des Lebens, die alle Merkmale eines Organismus aufweist.", definitionEN: "The smallest functional unit of life that exhibits all characteristics of an organism." },
  { termDE: "Mitose", termEN: "Mitosis", definitionDE: "Kernteilung, bei der zwei genetisch identische Tochterkerne entstehen. Umfasst Prophase, Metaphase, Anaphase und Telophase.", definitionEN: "Nuclear division producing two genetically identical daughter nuclei. Includes prophase, metaphase, anaphase, and telophase." },
  { termDE: "Meiose", termEN: "Meiosis", definitionDE: "Reduktionszeilung zur Bildung von Gameten mit halbem Chromosomensatz (haploid). Zwei aufeinanderfolgende Teilungen.", definitionEN: "Reduction division producing gametes with half the chromosome number (haploid). Two successive divisions." },
  { termDE: "DNA (Desoxyribonukleinsäure)", termEN: "DNA (Deoxyribonucleic acid)", definitionDE: "Doppelsträngiges Makromolekül, das die genetische Information trägt. Aufgebaut aus Nukleotiden mit Desoxyribose.", definitionEN: "Double-stranded macromolecule carrying genetic information. Built from nucleotides containing deoxyribose." },
  { termDE: "Enzym", termEN: "Enzyme", definitionDE: "Biokatalysator (meist Protein), der biochemische Reaktionen beschleunigt, ohne selbst verbraucht zu werden.", definitionEN: "Biocatalyst (usually protein) that accelerates biochemical reactions without being consumed." },
  { termDE: "Homöostase", termEN: "Homeostasis", definitionDE: "Aufrechterhaltung eines stabilen inneren Milieus trotz äußerer Schwankungen.", definitionEN: "Maintenance of a stable internal environment despite external fluctuations." },
  { termDE: "Photosynthese", termEN: "Photosynthesis", definitionDE: "Prozess in Chloroplasten, bei dem Lichtenergie in chemische Energie umgewandelt wird: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.", definitionEN: "Process in chloroplasts converting light energy into chemical energy: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂." },
  { termDE: "Natürliche Selektion", termEN: "Natural Selection", definitionDE: "Evolutionsmechanismus nach Darwin: Individuen mit vorteilhaften Merkmalen haben höhere Überlebens- und Fortpflanzungschancen.", definitionEN: "Darwinian mechanism: individuals with advantageous traits have higher survival and reproductive success." },
  { termDE: "Prokaryot", termEN: "Prokaryote", definitionDE: "Einzelliger Organismus ohne membranumschlossenen Zellkern. Umfasst Bakterien und Archaeen.", definitionEN: "Single-celled organism without a membrane-bound nucleus. Includes Bacteria and Archaea." },
  { termDE: "Eukaryot", termEN: "Eukaryote", definitionDE: "Organismus mit membranumschlossenem Zellkern und Kompartimentierung. Umfasst Tiere, Pflanzen, Pilze, Protisten.", definitionEN: "Organism with membrane-bound nucleus and compartmentalization. Includes animals, plants, fungi, protists." },
  { termDE: "Ribosom", termEN: "Ribosome", definitionDE: "Zellorganell für die Proteinbiosynthese (Translation). Besteht aus rRNA und Proteinen.", definitionEN: "Cellular organelle for protein biosynthesis (translation). Composed of rRNA and proteins." },
  { termDE: "Mitochondrium", termEN: "Mitochondrion", definitionDE: "Kraftwerk der Zelle. Ort der Zellatmung und ATP-Produktion. Besitzt eigene DNA.", definitionEN: "Powerhouse of the cell. Site of cellular respiration and ATP production. Contains its own DNA." },
  { termDE: "Chloroplast", termEN: "Chloroplast", definitionDE: "Organell der Pflanzenzellen für die Photosynthese. Enthält Chlorophyll und Thylakoide.", definitionEN: "Plant cell organelle for photosynthesis. Contains chlorophyll and thylakoids." },
  { termDE: "Ionenbindung", termEN: "Ionic bond", definitionDE: "Chemische Bindung durch elektrostatische Anziehung zwischen Kationen und Anionen.", definitionEN: "Chemical bond through electrostatic attraction between cations and anions after electron transfer." },
  { termDE: "Kovalente Bindung", termEN: "Covalent bond", definitionDE: "Chemische Bindung durch gemeinsame Nutzung von Elektronenpaaren zwischen Atomen.", definitionEN: "Chemical bond through sharing of electron pairs between atoms." },
  { termDE: "Lipid", termEN: "Lipid", definitionDE: "Hydrophobe Biomoleküle: Fette (Energiespeicher), Phospholipide (Membranen), Steroide (Signalmoleküle).", definitionEN: "Hydrophobic biomolecules: fats (energy storage), phospholipids (membranes), steroids (signaling)." },
  { termDE: "Protein", termEN: "Protein", definitionDE: "Makromolekül aus Aminosäuren. Funktionen: Enzyme, Strukturproteine, Transport, Immunabwehr.", definitionEN: "Macromolecule of amino acids. Functions: enzymes, structural proteins, transport, immune defense." },
  { termDE: "Ökosystem", termEN: "Ecosystem", definitionDE: "Funktionelle Einheit aus Biozönose und Biotop mit Energie- und Stoffkreisläufen.", definitionEN: "Functional unit of biocoenosis and biotope with energy and nutrient cycles." },
  { termDE: "Homologie", termEN: "Homology", definitionDE: "Strukturelle Ähnlichkeit aufgrund gemeinsamer Abstammung. Wichtiges Evolutionsargument.", definitionEN: "Structural similarity due to common ancestry. Key evolutionary evidence." },
  { termDE: "Mendel'sche Regeln", termEN: "Mendel's Laws", definitionDE: "Uniformitätsregel, Spaltungsregel und Unabhängigkeitsregel. Grundgesetze der Vererbung.", definitionEN: "Law of Uniformity, Law of Segregation, and Law of Independent Assortment. Foundational genetics laws." },
];

async function callClaude(systemPrompt, userPrompt, jsonMode = false, model = SONNET) {
  const response = await client.messages.create({
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  if (jsonMode) {
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const jsonStr = fenceMatch ? fenceMatch[1].trim() : text.trim();
    return JSON.parse(jsonStr);
  }

  return text;
}

async function callClaudeChat(systemPrompt, messages) {
  const response = await client.messages.create({
    model: SONNET,
    max_tokens: 4096,
    system: systemPrompt,
    messages: messages,
  });

  return response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action, topic, question, history } = req.body;

  try {
    switch (action) {
      case 'flashcards': {
        const data = await callClaude(
          `You are a biology education expert for the Austrian StEOP exam. Context: ${SYLLABUS_CONTEXT}`,
          `Generate 5 biology flashcards for the topic "${topic}" based on the Austrian university syllabus.
          Use Austrian scientific terminology where applicable.
          Respond ONLY with a JSON array (no markdown, no explanation) of objects with keys: termDE, termEN, definitionDE, definitionEN.`,
          true,
          HAIKU
        );
        return res.json(data.map((c) => ({ ...c, level: 1 })));
      }

      case 'quiz': {
        const data = await callClaude(
          `You are a biology quiz master for the Austrian StEOP exam. Context: ${SYLLABUS_CONTEXT}`,
          `Generate 5 multiple choice quiz questions for the topic "${topic}".
          Include Austrian scientific terms. Each question must have 4 options.
          Respond ONLY with a JSON array (no markdown, no explanation) of objects with keys: questionDE, questionEN, optionsDE (array of 4 strings), optionsEN (array of 4 strings), correctIndex (0-3), explanationDE, explanationEN.`,
          true,
          HAIKU
        );
        return res.json(data);
      }

      case 'syllabus': {
        const data = await callClaude(
          `You are a biology curriculum planner for the Austrian StEOP exam. Context: ${SYLLABUS_CONTEXT}`,
          `Break down the Austrian biology syllabus (Grundlagen der Biologie) into a 12-week study plan covering all 9 chapters.
          Respond ONLY with a JSON array (no markdown, no explanation) of 12 objects with keys: week (integer), topicDE, topicEN, detailsDE (array of strings), detailsEN (array of strings).`,
          true,
          HAIKU
        );
        return res.json(data.map((g) => ({ ...g, completed: false })));
      }

      case 'study-guide': {
        const text = await callClaude(
          `You are a world-class biology professor for Austrian university students. Context: ${SYLLABUS_CONTEXT}`,
          `Create a comprehensive study guide for the biology topic: "${topic}".
          Include key concepts, technical terms in German and English, a "Did you know?" section, and exam summary.
          Format in Markdown.`
        );
        return res.json({ text });
      }

      case 'tutor': {
        const claudeMessages = (history || []).map((h) => ({
          role: h.role === 'model' ? 'assistant' : 'user',
          content: h.text,
        }));
        claudeMessages.push({ role: 'user', content: question });

        const text = await callClaudeChat(
          `You are a helpful Biology Tutor for Austrian StEOP exam students.
          Context: ${SYLLABUS_CONTEXT}
          Use both German and English terms. Be encouraging.`,
          claudeMessages
        );
        return res.json({ text });
      }

      case 'glossary': {
        return res.json(HARDCODED_GLOSSARY);
      }

      case 'deep-learn': {
        const text = await callClaude(
          `You are a world-class biology professor. Context: ${SYLLABUS_CONTEXT}`,
          `Provide a DEEP, EXHAUSTIVE explanation for: "${topic}" from the Austrian StEOP syllabus.
          Include mechanisms, definitions, historical context, Austrian terminology, examples, and a Mastery Check with 3 questions.
          Format in Markdown with headings and bold terms. Use German and English for technical terms.`
        );
        return res.json({ text });
      }

      default:
        return res.status(400).json({ error: 'Unknown action' });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'AI request failed', details: error.message });
  }
}
