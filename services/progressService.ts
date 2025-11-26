import { UserProgress } from '../types';

const STORAGE_KEY = 'linuxTutorProgress';

const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: [],
  commandsExecuted: [],
  quizScores: {},
  achievements: [],
  startDate: Date.now(),
  lastActivity: Date.now()
};

export const progressService = {
  load(): UserProgress {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...DEFAULT_PROGRESS, ...JSON.parse(stored) } : DEFAULT_PROGRESS;
    } catch (e) {
      return DEFAULT_PROGRESS;
    }
  },

  save(progress: UserProgress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  },
  
  exportData(): string {
    const data = this.load();
    return JSON.stringify({ ...data, exportDate: Date.now() }, null, 2);
  },
  
  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      // Basic validation
      if (!data.completedLessons || !data.commandsExecuted) return false;
      
      const current = this.load();
      // Merge logic (union of completions)
      const merged: UserProgress = {
          ...current,
          completedLessons: Array.from(new Set([...current.completedLessons, ...data.completedLessons])),
          commandsExecuted: Array.from(new Set([...current.commandsExecuted, ...data.commandsExecuted])),
          achievements: Array.from(new Set([...current.achievements, ...data.achievements])),
          quizScores: { ...current.quizScores, ...data.quizScores }
      };
      
      this.save(merged);
      return true;
    } catch (e) {
      return false;
    }
  }
};