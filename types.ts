
export interface LessonStep {
  order: number;
  instruction: string;
  command: string;
  expectedOutput?: string;
  hint: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string; // Markdown content
  commands: string[];
  steps: LessonStep[];
  quiz: QuizQuestion[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface Course {
  id: string;
  title: string;
  icon: string;
  description: string;
  lessons: Lesson[];
}

export interface UserProgress {
  completedLessons: string[];
  commandsExecuted: string[];
  quizScores: Record<string, { score: number; total: number; date: number }>;
  achievements: string[];
  startDate: number;
  lastActivity: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (progress: UserProgress) => boolean;
}

export interface FileSystemNode {
  type: 'dir' | 'file';
  contents?: string[] | string; // Array of names for dir, string content for file
  parent?: string;
}

export interface AIExplanation {
  explanation: string;
  syntax?: string;
  flags?: { flag: string; description: string }[];
  scenarios?: { description: string; output: string }[];
  tips?: string[];
  nextStep?: string;
  relatedCommands?: string[];
}
