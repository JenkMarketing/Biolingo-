import { 
  BookOpen, 
  Brain, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Flame,
  Globe, 
  Home, 
  Languages, 
  ListTodo, 
  Medal,
  Sparkles, 
  Trophy,
  XCircle,
  MessageSquare,
  Search,
  Send,
  Loader2,
  Volume2,
  VolumeX,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, useMemo, useRef } from "react";
import ReactMarkdown from "react-markdown";
import confetti from "canvas-confetti";
import { Button, GlassCard } from "./components/UI";
import { BioLingoService } from "./services/bioService";
import { soundService } from "./services/soundService";
import { AppState, Flashcard, Language, QuizQuestion, WeeklyGoal, Badge, ChatMessage, GlossaryTerm } from "./types";

const bioService = new BioLingoService();

const INITIAL_BADGES: Badge[] = [
  { id: 'week1', nameDE: 'Chemie-Starter', nameEN: 'Chemistry Starter', icon: '🧪' },
  { id: 'week2', nameDE: 'Biomolekül-Experte', nameEN: 'Biomolecule Expert', icon: '🍬' },
  { id: 'week3', nameDE: 'Zell-Architekt', nameEN: 'Cell Architect', icon: '🧬' },
  { id: 'week4', nameDE: 'Organellen-Meister', nameEN: 'Organelle Master', icon: '🔬' },
  { id: 'week5', nameDE: 'Evolutions-Entdecker', nameEN: 'Evolution Explorer', icon: '🐒' },
  { id: 'week6', nameDE: 'Stammbaum-Analyst', nameEN: 'Tree Analyst', icon: '🌳' },
  { id: 'week7', nameDE: 'Botanik-Kenner', nameEN: 'Botany Buff', icon: '🌿' },
  { id: 'week8', nameDE: 'Physiologie-Profi', nameEN: 'Physiology Pro', icon: '🫀' },
  { id: 'week9', nameDE: 'Ernährungs-Spezialist', nameEN: 'Nutrition Specialist', icon: '🍎' },
  { id: 'week10', nameDE: 'Ökologie-Wächter', nameEN: 'Ecology Guardian', icon: '🌍' },
  { id: 'week11', nameDE: 'Genetik-Genie', nameEN: 'Genetics Genius', icon: '🧬' },
  { id: 'week12', nameDE: 'StEOP-Ready', nameEN: 'StEOP Ready', icon: '🎓' },
  { id: 'quiz10', nameDE: 'Quiz-König', nameEN: 'Quiz King', icon: '👑' },
  { id: 'streak7', nameDE: '7-Tage-Feuer', nameEN: '7-Day Fire', icon: '🔥' },
];

export default function App() {
  const [state, setState] = useState<AppState>({
    view: 'home',
    language: 'DE',
    progress: 0,
    points: 0,
    streak: 0,
    badges: INITIAL_BADGES,
    soundEnabled: true
  });

  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);

  const [syllabus, setSyllabus] = useState<WeeklyGoal[]>([]);
  const [loading, setLoading] = useState(false);
  const [studyGuide, setStudyGuide] = useState<string>("");
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [fullSyllabus, setFullSyllabus] = useState<{ chapter: string, subtopics: string[] }[]>([]);
  const [deepLearnContent, setDeepLearnContent] = useState<string>("");
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = (de: string, en: string) => state.language === 'DE' ? de : en;

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        const goals = await bioService.getSyllabusBreakdown();
        setSyllabus(goals);
      } catch (error) {
        console.error("Failed to load initial data", error);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);

  const recordLearningActivity = () => {
    const today = new Date().toISOString().split('T')[0];
    if (state.lastLearningDate === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    setState(prev => ({
      ...prev,
      lastLearningDate: today,
      streak: prev.lastLearningDate === yesterdayStr ? prev.streak + 1 : 1
    }));
  };

  const startFlashcards = async (topic: string) => {
    soundService.playClick();
    recordLearningActivity();
    setLoading(true);
    try {
      const cards = await bioService.generateFlashcards(topic);
      setFlashcards(cards);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setState(prev => ({ ...prev, view: 'flashcards', currentTopic: topic }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async (topic: string) => {
    soundService.playClick();
    recordLearningActivity();
    setLoading(true);
    try {
      const questions = await bioService.generateQuiz(topic);
      setQuiz(questions);
      setCurrentQuizIndex(0);
      setQuizScore(0);
      setQuizFinished(false);
      setQuizFeedback(null);
      setSelectedOptionIndex(null);
      setState(prev => ({ ...prev, view: 'quiz', currentTopic: topic }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startTutor = () => {
    soundService.playClick();
    setState(prev => ({ ...prev, view: 'tutor' }));
    if (chatMessages.length === 0) {
      setChatMessages([{ role: 'model', text: t('Hallo! Ich bin dein Bio-Tutor. Wie kann ich dir heute bei deinem StEOP-Studium helfen?', 'Hello! I am your Bio Tutor. How can I help you with your StEOP studies today?') }]);
    }
  };

  const sendMessage = async () => {
    if (!chatInput.trim()) return;
    soundService.playClick();
    const userMsg = { role: 'user' as const, text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsTyping(true);
    try {
      const response = await bioService.askTutor(chatInput, chatMessages);
      setChatMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const startGlossary = async () => {
    soundService.playClick();
    setState(prev => ({ ...prev, view: 'glossary' }));
    if (glossary.length === 0) {
      setLoading(true);
      try {
        const terms = await bioService.getGlossary();
        setGlossary(terms);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const startLearn = async (goal: WeeklyGoal) => {
    recordLearningActivity();
    setLoading(true);
    try {
      const guide = await bioService.getStudyGuide(goal.topicDE);
      setStudyGuide(guide);
      setState(prev => ({ ...prev, view: 'learn', currentWeek: goal }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startDeepLearn = async () => {
    soundService.playClick();
    setState(prev => ({ ...prev, view: 'deep-learn' }));
    if (fullSyllabus.length === 0) {
      setLoading(true);
      try {
        const structure = await bioService.getFullSyllabusStructure();
        setFullSyllabus(structure);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
  };

  const loadDeepTopic = async (topic: string) => {
    soundService.playClick();
    setSelectedSubtopic(topic);
    setLoading(true);
    try {
      const content = await bioService.getDeepLearningContent(topic);
      setDeepLearnContent(content);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizAnswer = (index: number) => {
    setSelectedOptionIndex(index);
    const current = quiz[currentQuizIndex];
    const isCorrect = index === current.correctIndex;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      setState(prev => ({ ...prev, points: prev.points + 10 }));
      soundService.playSuccess();
    } else {
      // Add the question to the end of the list to retry later
      setQuiz(prev => [...prev, current]);
      soundService.playError();
    }
    
    setQuizFeedback({
      correct: isCorrect,
      message: t(current.explanationDE, current.explanationEN)
    });
  };

  const nextQuizQuestion = () => {
    soundService.playClick();
    setQuizFeedback(null);
    setSelectedOptionIndex(null);
    if (currentQuizIndex < quiz.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
      soundService.playSuccess();
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF6B6B', '#4ECDC4', '#FFE66D']
      });
    }
  };

  const toggleGoalCompletion = (idx: number) => {
    const newSyllabus = [...syllabus];
    const goal = newSyllabus[idx];
    goal.completed = !goal.completed;
    setSyllabus(newSyllabus);

    if (goal.completed) {
      soundService.playSuccess();
      const badgeId = `week${goal.week}`;
      setState(prev => {
        const badge = prev.badges.find(b => b.id === badgeId);
        if (!badge || badge.unlockedAt) return prev;
        
        return {
          ...prev,
          points: prev.points + 100,
          badges: prev.badges.map(b => b.id === badgeId ? { ...b, unlockedAt: new Date().toISOString() } : b)
        };
      });
    } else {
      soundService.playClick();
    }
  };

  const toggleSound = () => {
    setState(prev => {
      const next = !prev.soundEnabled;
      soundService.toggle(next);
      return { ...prev, soundEnabled: next };
    });
  };

  const toggleLanguage = () => {
    setState(prev => ({ ...prev, language: prev.language === 'DE' ? 'EN' : 'DE' }));
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setState(prev => ({ ...prev, view: 'home' }))}>
          <div className="w-12 h-12 bg-punchy-coral rounded-2xl flex items-center justify-center shadow-lg shadow-punchy-coral/30">
            <Sparkles className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">BioLingo AT</h1>
            <p className="text-xs text-slate-400 uppercase tracking-widest">{t('Österreichische Biologie', 'Austrian Biology')}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <Flame size={16} className={state.streak > 0 ? "text-orange-500" : "text-slate-600"} />
            <span className="text-sm font-bold text-slate-200">{state.streak}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <Trophy size={16} className="text-yellow-500" />
            <span className="text-sm font-bold text-slate-200">{state.points}</span>
          </div>
          <Button variant="ghost" onClick={toggleSound} className="!p-2 !rounded-full w-10 h-10">
            {state.soundEnabled ? <Volume2 size={20} className="text-slate-400" /> : <VolumeX size={20} className="text-red-400" />}
          </Button>
          <Button variant="ghost" onClick={toggleLanguage} className="!p-2 !rounded-full w-10 h-10">
            <Languages size={20} className="text-slate-400" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow relative">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-64 gap-4"
            >
              <div className="w-12 h-12 border-4 border-punchy-coral border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400">{t('Lade biologisches Wissen...', 'Loading biological knowledge...')}</p>
            </motion.div>
          ) : state.view === 'home' ? (
            <motion.div 
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <GlassCard className="flex flex-col gap-4 md:col-span-2 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                      <GraduationCap className="text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{t('Deep Learning Modus', 'Deep Learning Mode')}</h2>
                      <p className="text-slate-400 text-xs">{t('Lerne jedes Detail des Lehrplans.', 'Master every detail of the syllabus.')}</p>
                    </div>
                  </div>
                  <Button onClick={startDeepLearn} className="bg-emerald-600 hover:bg-emerald-500">
                    {t('Eintauchen', 'Dive In')}
                  </Button>
                </div>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4 md:col-span-2 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center">
                      <MessageSquare className="text-indigo-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{t('KI Bio-Tutor', 'AI Bio Tutor')}</h2>
                      <p className="text-slate-400 text-xs">{t('Stelle Fragen zum StEOP-Stoff.', 'Ask questions about the syllabus.')}</p>
                    </div>
                  </div>
                  <Button onClick={startTutor}>
                    {t('Chatten', 'Chat')}
                  </Button>
                </div>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <BookOpen className="text-blue-400" />
                </div>
                <h2 className="text-xl font-semibold">{t('Lernkarten', 'Flashcards')}</h2>
                <p className="text-slate-400 text-sm">
                  {t('Generiere 5 Karten zu einem Thema deiner Wahl.', 'Generate 5 cards for a topic of your choice.')}
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {['Photosynthese', 'Zellzyklus', 'Genetik', 'Ökologie'].map(topic => (
                    <button 
                      key={topic}
                      onClick={() => startFlashcards(topic)}
                      className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-full text-xs transition-colors"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <Brain className="text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold">{t('Interaktives Quiz', 'Interactive Quiz')}</h2>
                <p className="text-slate-400 text-sm">
                  {t('Teste dein Wissen mit Multiple-Choice Fragen.', 'Test your knowledge with multiple-choice questions.')}
                </p>
                <Button onClick={() => startQuiz('Zellbiologie')} className="mt-auto">
                  {t('Quiz starten 🌸', 'Start Quiz 🌸')}
                </Button>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4">
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                  <Search className="text-amber-400" />
                </div>
                <h2 className="text-xl font-semibold">{t('Bio-Glossar', 'Bio Glossary')}</h2>
                <p className="text-slate-400 text-sm">
                  {t('Schlage wichtige Begriffe nach.', 'Look up essential terms.')}
                </p>
                <Button variant="secondary" onClick={startGlossary} className="mt-auto">
                  {t('Öffnen', 'Open')}
                </Button>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <ListTodo className="text-purple-400" />
                </div>
                <h2 className="text-xl font-semibold">{t('Lehrplan', 'Syllabus')}</h2>
                <p className="text-slate-400 text-sm">
                  {t('Dein wöchentlicher Lernplan für die StEOP.', 'Your weekly study plan for the orientation phase.')}
                </p>
                <Button variant="secondary" onClick={() => setState(prev => ({ ...prev, view: 'syllabus' }))} className="mt-auto">
                  {t('Plan ansehen', 'View Plan')}
                </Button>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4 md:col-span-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center">
                      <Flame className="text-orange-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{t('Dein Fortschritt', 'Your Progress')}</h2>
                      <div className="flex gap-4 mt-1">
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-bold text-orange-400">{state.streak}</span>
                          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Streak</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-bold text-emerald-400">{state.points}</span>
                          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Points</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => setState(prev => ({ ...prev, view: 'achievements' }))}>
                    {t('Erfolge', 'Badges')}
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          ) : state.view === 'flashcards' ? (
            <motion.div 
              key="flashcards"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-8"
            >
              <div className="flex items-center justify-between w-full">
                <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'home' }))}>
                  <ChevronLeft /> {t('Zurück', 'Back')}
                </Button>
                <span className="text-slate-400 text-sm">{currentCardIndex + 1} / {flashcards.length}</span>
              </div>

              <div 
                className="w-full max-w-md aspect-[3/4] perspective-1000 cursor-pointer group"
                onClick={() => {
                  soundService.playClick();
                  setIsFlipped(!isFlipped);
                }}
              >
                <motion.div 
                  className="relative w-full h-full transition-all duration-500 preserve-3d"
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden glass-container p-12 flex flex-col items-center justify-center text-center gap-6">
                    <span className="text-xs uppercase tracking-widest text-punchy-coral font-bold">{t('Begriff', 'Term')}</span>
                    <h3 className="text-4xl font-bold">{t(flashcards[currentCardIndex].termDE, flashcards[currentCardIndex].termEN)}</h3>
                    <p className="text-slate-500 text-sm italic">{t('Klicken zum Umdrehen', 'Click to flip')}</p>
                  </div>
                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden glass-container p-8 flex flex-col items-center justify-center text-center gap-4 rotate-y-180">
                    <span className="text-xs uppercase tracking-widest text-punchy-coral font-bold">{t('Definition', 'Definition')}</span>
                    <p className="text-lg leading-relaxed">
                      {t(flashcards[currentCardIndex].definitionDE, flashcards[currentCardIndex].definitionEN)}
                    </p>
                    <div className="mt-6 flex flex-col gap-2 w-full">
                      <p className="text-xs text-slate-500">{t('Leistungsniveau:', 'Performance Level:')}</p>
                      <div className="flex justify-center gap-2">
                        {[1, 2, 3, 4, 5].map(lvl => (
                          <button 
                            key={lvl}
                            className={`w-8 h-8 rounded-full border border-white/20 text-xs flex items-center justify-center transition-colors ${flashcards[currentCardIndex].level === lvl ? 'bg-punchy-coral text-white' : 'hover:bg-white/10'}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              soundService.playClick();
                              const newCards = [...flashcards];
                              newCards[currentCardIndex].level = lvl;
                              setFlashcards(newCards);
                            }}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              <div className="flex gap-4">
                <Button 
                  variant="secondary" 
                  onClick={() => { 
                    soundService.playClick();
                    setCurrentCardIndex(prev => Math.max(0, prev - 1)); 
                    setIsFlipped(false); 
                  }}
                  className={currentCardIndex === 0 ? 'opacity-50 pointer-events-none' : ''}
                >
                  <ChevronLeft />
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => { 
                    soundService.playClick();
                    if (currentCardIndex < flashcards.length - 1) {
                      setCurrentCardIndex(prev => prev + 1);
                      setIsFlipped(false);
                    } else {
                      setState(prev => ({ ...prev, view: 'home', points: prev.points + 50 }));
                      soundService.playSuccess();
                      confetti({
                        particleCount: 100,
                        spread: 70,
                        origin: { y: 0.6 }
                      });
                    }
                  }}
                >
                  <ChevronRight />
                </Button>
              </div>
            </motion.div>
          ) : state.view === 'quiz' ? (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              {!quizFinished ? (
                <>
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">{t('Multiple Choice Quiz', 'Multiple Choice Quiz')}</h2>
                    <span className="text-slate-400">{currentQuizIndex + 1} / {quiz.length}</span>
                  </div>
                  
                  <GlassCard className="min-h-32 flex items-center justify-center text-center">
                    <p className="text-xl font-medium leading-snug">
                      {t(quiz[currentQuizIndex].questionDE, quiz[currentQuizIndex].questionEN)}
                    </p>
                  </GlassCard>

                  <div className="grid grid-cols-1 gap-3">
                    {quiz[currentQuizIndex].optionsDE.map((_, idx) => {
                      const isCorrect = idx === quiz[currentQuizIndex].correctIndex;
                      const isSelected = idx === selectedOptionIndex;
                      const showFeedback = quizFeedback !== null;
                      
                      let buttonClass = "justify-start text-left h-auto py-4 px-6 border transition-all duration-300 ";
                      let iconClass = "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ";
                      
                      if (!showFeedback) {
                        buttonClass += "!bg-white/5 hover:!bg-white/10 border-white/10";
                        iconClass += "bg-white/10";
                      } else {
                        if (isCorrect) {
                          buttonClass += "bg-emerald-500/20 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]";
                          iconClass += "bg-emerald-500 text-white";
                        } else if (isSelected && !isCorrect) {
                          buttonClass += "bg-red-500/20 border-red-500/50";
                          iconClass += "bg-red-500 text-white";
                        } else {
                          buttonClass += "bg-white/5 border-white/5 opacity-40 grayscale-[0.5]";
                          iconClass += "bg-white/5 text-slate-500";
                        }
                      }

                      return (
                        <Button 
                          key={idx}
                          onClick={() => !showFeedback && handleQuizAnswer(idx)} 
                          variant="secondary"
                          disabled={showFeedback}
                          className={buttonClass}
                        >
                          <div className="flex gap-4 items-center">
                            <div className={iconClass}>
                              {showFeedback && isCorrect ? <CheckCircle2 size={16} /> : 
                               showFeedback && isSelected && !isCorrect ? <XCircle size={16} /> : 
                               String.fromCharCode(65 + idx)}
                            </div>
                            <span className={showFeedback && isCorrect ? "font-bold text-emerald-400" : ""}>
                              {t(quiz[currentQuizIndex].optionsDE[idx], quiz[currentQuizIndex].optionsEN[idx])}
                            </span>
                          </div>
                        </Button>
                      );
                    })}
                  </div>

                  {quizFeedback && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`p-6 rounded-2xl border ${quizFeedback.correct ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}
                    >
                      <div className="flex items-center gap-3 mb-4">
                        {quizFeedback.correct ? (
                          <CheckCircle2 className="text-emerald-400" />
                        ) : (
                          <XCircle className="text-red-400" />
                        )}
                        <span className={`font-bold text-lg ${quizFeedback.correct ? 'text-emerald-400' : 'text-red-400'}`}>
                          {quizFeedback.correct ? t('Richtig!', 'Correct!') : t('Nicht ganz...', 'Not quite...')}
                        </span>
                      </div>

                      {!quizFeedback.correct && (
                        <p className="text-[10px] text-red-400 mb-4 italic">
                          {t('Diese Frage wird am Ende wiederholt.', 'This question will be repeated at the end.')}
                        </p>
                      )}

                      <div className="space-y-2">
                        <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">
                          {t('Erklärung', 'Explanation')}
                        </p>
                        <p className="text-slate-300 leading-relaxed">{quizFeedback.message}</p>
                      </div>

                      <Button onClick={nextQuizQuestion} className="mt-6 w-full">
                        {t('Nächste Frage 🌸', 'Next Question 🌸')}
                      </Button>
                    </motion.div>
                  )}
                </>
              ) : (
                <GlassCard className="text-center flex flex-col items-center gap-6 py-12">
                  <div className="w-20 h-20 bg-punchy-coral/20 rounded-full flex items-center justify-center">
                    <Trophy className="text-punchy-coral w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold">{t('Quiz beendet!', 'Quiz finished!')}</h3>
                    <p className="text-slate-400 mt-2">{t(`Du hast ${quizScore} von ${quiz.length} Punkten erreicht.`, `You scored ${quizScore} out of ${quiz.length} points.`)}</p>
                  </div>
                  <Button onClick={() => setState(prev => ({ ...prev, view: 'home' }))}>
                    {t('Zum Hauptmenü', 'Back to Home')}
                  </Button>
                </GlassCard>
              )}
            </motion.div>
          ) : state.view === 'tutor' ? (
            <motion.div 
              key="tutor"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col h-[600px] gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'home' }))} className="!p-2">
                    <ChevronLeft />
                  </Button>
                  <h2 className="text-2xl font-bold">{t('KI Bio-Tutor', 'AI Bio Tutor')}</h2>
                </div>
                <Button variant="ghost" onClick={() => setChatMessages([])} className="text-xs text-slate-500">
                  {t('Chat löschen', 'Clear Chat')}
                </Button>
              </div>

              <GlassCard className="flex-grow overflow-y-auto flex flex-col gap-4 p-4 scrollbar-hide">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-punchy-coral text-white rounded-tr-none' : 'bg-white/10 text-slate-200 rounded-tl-none border border-white/10'}`}>
                      <div className="prose prose-invert prose-sm">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none border border-white/10">
                      <Loader2 className="animate-spin text-slate-400" size={18} />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </GlassCard>

              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder={t('Frag mich etwas...', 'Ask me anything...')}
                  className="flex-grow bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-punchy-coral/50 transition-colors"
                />
                <Button onClick={sendMessage} disabled={isTyping || !chatInput.trim()}>
                  <Send size={18} />
                </Button>
              </div>
            </motion.div>
          ) : state.view === 'glossary' ? (
            <motion.div 
              key="glossary"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'home' }))} className="!p-2">
                  <ChevronLeft />
                </Button>
                <h2 className="text-2xl font-bold">{t('Bio-Glossar', 'Bio Glossary')}</h2>
              </div>

              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('Begriffe suchen...', 'Search terms...')}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-punchy-coral/50 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
                {glossary.filter(item => 
                  item.termDE.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  item.termEN.toLowerCase().includes(searchTerm.toLowerCase())
                ).map((item, i) => (
                  <GlassCard key={i} className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold text-punchy-coral">{item.termDE}</h3>
                      <span className="text-xs text-slate-500 font-mono">{item.termEN}</span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{t(item.definitionDE, item.definitionEN)}</p>
                  </GlassCard>
                ))}
              </div>
            </motion.div>
          ) : state.view === 'syllabus' ? (
            <motion.div 
              key="syllabus"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'home' }))} className="!p-2">
                  <ChevronLeft />
                </Button>
                <h2 className="text-2xl font-bold">{t('Wöchentlicher Lernplan', 'Weekly Study Plan')}</h2>
              </div>

              <div className="space-y-4">
                {syllabus.map((goal, idx) => {
                  const isSelected = state.selectedWeek?.week === goal.week;
                  return (
                    <div key={idx} className="flex flex-col">
                      <GlassCard 
                        className={`!p-4 flex items-center gap-4 transition-all duration-300 cursor-pointer relative z-10 ${isSelected ? 'bg-white/20 border-punchy-coral/50' : 'hover:bg-white/15'}`} 
                        onClick={() => {
                          setState(prev => ({ ...prev, selectedWeek: isSelected ? undefined : goal }));
                        }}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-colors ${goal.completed ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-400'}`}>
                          {goal.completed ? <CheckCircle2 size={20} /> : goal.week}
                        </div>
                        <div className="flex-grow">
                          <h4 className={`font-semibold transition-all ${goal.completed ? 'line-through text-slate-500' : ''}`}>{t(goal.topicDE, goal.topicEN)}</h4>
                          <p className="text-xs text-slate-500 uppercase tracking-wider">Week {goal.week}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" onClick={(e) => { 
                            e.stopPropagation(); 
                            toggleGoalCompletion(idx);
                          }} className="!p-2">
                            <CheckCircle2 size={18} className={goal.completed ? "text-emerald-400" : "text-slate-600"} />
                          </Button>
                          <motion.div animate={{ rotate: isSelected ? 90 : 0 }} className="flex items-center justify-center w-8">
                            <ChevronRight size={20} className="text-slate-500" />
                          </motion.div>
                        </div>
                      </GlassCard>

                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="glass-container !p-6 !bg-white/5 border-t-0 rounded-t-none -mt-2 pt-8 flex flex-col gap-6 mx-2">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                  <p className="text-[10px] font-bold text-punchy-coral/60 uppercase tracking-widest">Deutsch</p>
                                  <ul className="space-y-2">
                                    {goal.detailsDE.map((detail, i) => (
                                      <li key={i} className="flex gap-2 text-slate-200 text-sm leading-relaxed">
                                        <div className="w-1 h-1 rounded-full bg-punchy-coral mt-2 shrink-0" />
                                        <span>{detail}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="space-y-3">
                                  <p className="text-[10px] font-bold text-blue-400/60 uppercase tracking-widest">English</p>
                                  <ul className="space-y-2">
                                    {goal.detailsEN.map((detail, i) => (
                                      <li key={i} className="flex gap-2 text-slate-400 text-sm leading-relaxed">
                                        <div className="w-1 h-1 rounded-full bg-blue-400 mt-2 shrink-0" />
                                        <span>{detail}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Button onClick={() => startLearn(goal)} className="bg-blue-600 hover:bg-blue-500">
                                  <BookOpen size={18} />
                                  {t('Lernen', 'Learn')}
                                </Button>
                                <Button variant="secondary" onClick={() => startFlashcards(goal.topicDE)}>
                                  <Sparkles size={18} />
                                  {t('Lernkarten', 'Cards')}
                                </Button>
                                <Button variant="secondary" onClick={() => startQuiz(goal.topicDE)}>
                                  <Brain size={18} />
                                  {t('Quiz', 'Quiz')}
                                </Button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : state.view === 'learn' ? (
            <motion.div 
              key="learn"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'syllabus' }))} className="!p-2">
                  <ChevronLeft />
                </Button>
                <div>
                  <h2 className="text-2xl font-bold">{t(state.currentWeek?.topicDE || "", state.currentWeek?.topicEN || "") || t('Lernen', 'Learn')}</h2>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">Week {state.currentWeek?.week}</p>
                </div>
              </div>

              <GlassCard className="prose prose-invert max-w-none prose-punchy">
                <div className="markdown-body">
                  <ReactMarkdown>{studyGuide}</ReactMarkdown>
                </div>
              </GlassCard>

              <div className="grid grid-cols-2 gap-4">
                <Button onClick={() => startFlashcards(state.currentWeek?.topicDE || "")}>
                  <Sparkles size={18} />
                  {t('Lernkarten', 'Flashcards')}
                </Button>
                <Button variant="secondary" onClick={() => startQuiz(state.currentWeek?.topicDE || "")}>
                  <Brain size={18} />
                  {t('Quiz starten', 'Start Quiz')}
                </Button>
              </div>
            </motion.div>
          ) : state.view === 'deep-learn' ? (
            <motion.div 
              key="deep-learn"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'home' }))} className="!p-2">
                  <ChevronLeft />
                </Button>
                <h2 className="text-2xl font-bold">{t('Deep Learning: Der gesamte Stoff', 'Deep Learning: Full Syllabus')}</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Sidebar Navigation */}
                <GlassCard className="lg:col-span-1 !p-0 overflow-hidden flex flex-col max-h-[70vh]">
                  <div className="p-4 border-b border-white/10 bg-white/5">
                    <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400">{t('Inhaltsverzeichnis', 'Table of Contents')}</h3>
                  </div>
                  <div className="overflow-y-auto p-2 space-y-4">
                    {fullSyllabus.map((chapter, cIdx) => (
                      <div key={cIdx} className="space-y-1">
                        <p className="px-3 py-1 text-[10px] font-bold text-punchy-coral/60 uppercase tracking-widest">{chapter.chapter}</p>
                        <div className="space-y-0.5">
                          {chapter.subtopics.map((sub, sIdx) => (
                            <button
                              key={sIdx}
                              onClick={() => loadDeepTopic(sub)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all ${selectedSubtopic === sub ? 'bg-punchy-coral/20 text-punchy-coral font-bold' : 'text-slate-400 hover:bg-white/5'}`}
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Content Area */}
                <GlassCard className="lg:col-span-2 min-h-[70vh] flex flex-col gap-6">
                  {selectedSubtopic ? (
                    <>
                      <div className="border-b border-white/10 pb-4">
                        <h3 className="text-xl font-bold text-white">{selectedSubtopic}</h3>
                      </div>
                      <div className="prose prose-invert max-w-none prose-punchy overflow-y-auto pr-2">
                        <div className="markdown-body">
                          <ReactMarkdown>{deepLearnContent}</ReactMarkdown>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-12 gap-4">
                      <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                        <GraduationCap size={40} className="text-emerald-400" />
                      </div>
                      <h3 className="text-xl font-bold">{t('Wähle ein Thema aus', 'Select a Topic')}</h3>
                      <p className="text-slate-400 text-sm max-w-xs">
                        {t('Klicke links auf ein Thema, um tief in den Stoff einzutauchen und alles darüber zu lernen.', 'Click a topic on the left to dive deep and learn everything about it.')}
                      </p>
                    </div>
                  )}
                </GlassCard>
              </div>
            </motion.div>
          ) : state.view === 'achievements' ? (
            <motion.div 
              key="achievements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-8"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, view: 'home' }))} className="!p-2">
                  <ChevronLeft />
                </Button>
                <h2 className="text-2xl font-bold">{t('Deine Erfolge', 'Your Achievements')}</h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {state.badges.map((badge) => (
                  <GlassCard key={badge.id} className={`flex flex-col items-center gap-3 text-center transition-all ${badge.unlockedAt ? 'opacity-100 scale-100' : 'opacity-40 grayscale scale-95'}`}>
                    <div className="text-4xl mb-2">{badge.icon}</div>
                    <h4 className="font-bold text-sm">{t(badge.nameDE, badge.nameEN)}</h4>
                    {badge.unlockedAt ? (
                      <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-widest">Unlocked</p>
                    ) : (
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Locked</p>
                    )}
                  </GlassCard>
                ))}
              </div>

              <GlassCard className="flex flex-col items-center gap-4 py-8">
                <Trophy size={48} className="text-yellow-500" />
                <div className="text-center">
                  <h3 className="text-3xl font-bold">{state.points}</h3>
                  <p className="text-slate-400 uppercase text-xs tracking-widest font-bold">Total Points</p>
                </div>
              </GlassCard>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Footer Nav */}
      <footer className="mt-auto py-6 border-t border-white/10 flex justify-center gap-6 md:gap-12">
        <button onClick={() => { soundService.playClick(); setState(prev => ({ ...prev, view: 'home' })); }} className={`flex flex-col items-center gap-1 transition-colors ${state.view === 'home' ? 'text-punchy-coral' : 'text-slate-500 hover:text-slate-300'}`}>
          <Home size={20} />
          <span className="text-[10px] uppercase font-bold tracking-widest">{t('Home', 'Home')}</span>
        </button>
        <button onClick={() => { soundService.playClick(); setState(prev => ({ ...prev, view: 'syllabus' })); }} className={`flex flex-col items-center gap-1 transition-colors ${state.view === 'syllabus' ? 'text-punchy-coral' : 'text-slate-500 hover:text-slate-300'}`}>
          <ListTodo size={20} />
          <span className="text-[10px] uppercase font-bold tracking-widest">{t('Plan', 'Plan')}</span>
        </button>
        <button onClick={startTutor} className={`flex flex-col items-center gap-1 transition-colors ${state.view === 'tutor' ? 'text-punchy-coral' : 'text-slate-500 hover:text-slate-300'}`}>
          <MessageSquare size={20} />
          <span className="text-[10px] uppercase font-bold tracking-widest">{t('Tutor', 'Tutor')}</span>
        </button>
        <button onClick={startGlossary} className={`flex flex-col items-center gap-1 transition-colors ${state.view === 'glossary' ? 'text-punchy-coral' : 'text-slate-500 hover:text-slate-300'}`}>
          <Search size={20} />
          <span className="text-[10px] uppercase font-bold tracking-widest">{t('Glossar', 'Glossary')}</span>
        </button>
        <button onClick={startDeepLearn} className={`flex flex-col items-center gap-1 transition-colors ${state.view === 'deep-learn' ? 'text-punchy-coral' : 'text-slate-500 hover:text-slate-300'}`}>
          <GraduationCap size={20} />
          <span className="text-[10px] uppercase font-bold tracking-widest">{t('Deep Learn', 'Deep Learn')}</span>
        </button>
        <button onClick={() => { soundService.playClick(); setState(prev => ({ ...prev, view: 'achievements' })); }} className={`flex flex-col items-center gap-1 transition-colors ${state.view === 'achievements' ? 'text-punchy-coral' : 'text-slate-500 hover:text-slate-300'}`}>
          <Medal size={20} />
          <span className="text-[10px] uppercase font-bold tracking-widest">{t('Erfolge', 'Badges')}</span>
        </button>
      </footer>

      {/* Global Styles for 3D Flip */}
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
