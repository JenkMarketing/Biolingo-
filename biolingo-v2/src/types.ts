
export type Language = 'DE' | 'EN';

export interface Flashcard {
  termDE: string;
  termEN: string;
  definitionDE: string;
  definitionEN: string;
  level: number; // 1-5
}

export interface QuizQuestion {
  questionDE: string;
  questionEN: string;
  optionsDE: string[];
  optionsEN: string[];
  correctIndex: number;
  explanationDE: string;
  explanationEN: string;
}

export interface WeeklyGoal {
  week: number;
  topicDE: string;
  topicEN: string;
  detailsDE: string[];
  detailsEN: string[];
  completed: boolean;
}

export interface Badge {
  id: string;
  nameDE: string;
  nameEN: string;
  icon: string;
  unlockedAt?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GlossaryTerm {
  termDE: string;
  termEN: string;
  definitionDE: string;
  definitionEN: string;
}

export interface AppState {
  view: 'home' | 'flashcards' | 'quiz' | 'syllabus' | 'learn' | 'achievements' | 'tutor' | 'glossary' | 'deep-learn';
  language: Language;
  currentTopic?: string;
  progress: number;
  selectedWeek?: WeeklyGoal;
  currentWeek?: WeeklyGoal;
  points: number;
  streak: number;
  lastLearningDate?: string;
  badges: Badge[];
  soundEnabled: boolean;
}
