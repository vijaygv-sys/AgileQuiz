export type QuizLevel = 'beginner' | 'intermediate' | 'advanced' | 'pro';

export interface Question {
  id: string;
  level: QuizLevel;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  created_at: string;
}

export interface QuizSession {
  id: string;
  user_id: string;
  level: QuizLevel;
  score: number;
  total_questions: number;
  completed_at: string;
  created_at: string;
}

export interface QuizAnswer {
  id: string;
  session_id: string;
  question_id: string;
  user_answer: number;
  is_correct: boolean;
  created_at: string;
}

export interface QuizResult {
  level: QuizLevel;
  score: number;
  total: number;
  percentage: number;
  date: string;
}
