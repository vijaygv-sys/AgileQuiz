import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Question, QuizLevel, QuizSession } from '@/types/database';

interface QuizContextType {
  currentLevel: QuizLevel | null;
  questions: Question[];
  currentQuestionIndex: number;
  score: number;
  userAnswers: number[];
  sessionId: string | null;
  isLoading: boolean;
  startQuiz: (level: QuizLevel) => Promise<void>;
  submitAnswer: (answer: number) => void;
  nextQuestion: () => void;
  resetQuiz: () => void;
  getUserId: () => Promise<string>;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [currentLevel, setCurrentLevel] = useState<QuizLevel | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getUserId = async (): Promise<string> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) return user.id;

    const anonymousId = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return anonymousId;
  };

  const startQuiz = async (level: QuizLevel) => {
    setIsLoading(true);
    try {
      const userId = await getUserId();

      const { data: allQuestions, error } = await supabase
        .from('questions')
        .select('*')
        .eq('level', level);

      if (error) throw error;

      if (allQuestions && allQuestions.length > 0) {
        const { data: previousSessions } = await supabase
          .from('quiz_sessions')
          .select('answered_question_ids')
          .eq('user_id', userId)
          .eq('level', level);

        const answeredIds = new Set<string>();
        if (previousSessions) {
          previousSessions.forEach((session: any) => {
            if (session.answered_question_ids && Array.isArray(session.answered_question_ids)) {
              session.answered_question_ids.forEach((id: string) => answeredIds.add(id));
            }
          });
        }

        const newQuestions = allQuestions.filter((q) => !answeredIds.has(q.id));

        const selectedQuestions = newQuestions.length > 0
          ? newQuestions.sort(() => Math.random() - 0.5).slice(0, 5)
          : allQuestions.sort(() => Math.random() - 0.5).slice(0, 5);

        setQuestions(selectedQuestions);
        setCurrentLevel(level);
        setCurrentQuestionIndex(0);
        setScore(0);
        setUserAnswers([]);

        const questionIds = selectedQuestions.map((q) => q.id);

        const { data: session, error: sessionError } = await supabase
          .from('quiz_sessions')
          .insert({
            user_id: userId,
            level,
            score: 0,
            total_questions: 5,
            answered_question_ids: questionIds,
          })
          .select()
          .single();

        if (sessionError) throw sessionError;
        if (session) setSessionId(session.id);
      }
    } catch (error) {
      console.error('Error starting quiz:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async (answer: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = answer === currentQuestion.correct_answer;

    setUserAnswers([...userAnswers, answer]);

    if (isCorrect) {
      setScore(score + 1);
    }

    if (sessionId && currentQuestion) {
      try {
        await supabase.from('quiz_answers').insert({
          session_id: sessionId,
          question_id: currentQuestion.id,
          user_answer: answer,
          is_correct: isCorrect,
        });
      } catch (error) {
        console.error('Error saving answer:', error);
      }
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const resetQuiz = () => {
    setCurrentLevel(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setUserAnswers([]);
    setSessionId(null);
  };

  useEffect(() => {
    const updateSessionScore = async () => {
      if (sessionId && currentQuestionIndex === questions.length && questions.length > 0) {
        try {
          await supabase
            .from('quiz_sessions')
            .update({ score })
            .eq('id', sessionId);
        } catch (error) {
          console.error('Error updating session score:', error);
        }
      }
    };

    updateSessionScore();
  }, [currentQuestionIndex, questions.length, sessionId, score]);

  return (
    <QuizContext.Provider
      value={{
        currentLevel,
        questions,
        currentQuestionIndex,
        score,
        userAnswers,
        sessionId,
        isLoading,
        startQuiz,
        submitAnswer,
        nextQuestion,
        resetQuiz,
        getUserId,
      }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (context === undefined) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
