export type TestMode = 'test' | 'practice';

export type TestDuration = 60 | 120 | 300;

export type PassageCategory = 'General' | 'Govt Job' | 'BCS' | 'Literature';

export type TestStatus = 'idle' | 'running' | 'completed';

export interface Passage {
  id: string;
  category: PassageCategory;
  titleBn: string;
  titleEn: string;
  text: string;
}

export interface TypingStats {
  wpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  incorrectChars: number;
  totalTyped: number;
  elapsedSeconds: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  mode: TestMode;
  durationSeconds: number;
  durationLabel: string;
  category: PassageCategory;
  wpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  totalTyped: number;
}
