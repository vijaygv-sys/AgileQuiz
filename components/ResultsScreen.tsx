import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Animated,
} from 'react-native';
import { useQuiz } from '@/contexts/QuizContext';
import { supabase } from '@/lib/supabase';
import { QuizSession, QuizLevel } from '@/types/database';
import {
  Trophy,
  TrendingUp,
  ArrowRight,
  Home,
  Sparkles,
} from 'lucide-react-native';
import PerformanceChart from './PerformanceChart';
import CelebrationAnimation from './CelebrationAnimation';

interface ResultsScreenProps {
  onExit: () => void;
}

export default function ResultsScreen({ onExit }: ResultsScreenProps) {
  const { score, questions, currentLevel, resetQuiz, startQuiz, getUserId } =
    useQuiz();
  const [pastResults, setPastResults] = useState<QuizSession[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const scaleAnim = useState(new Animated.Value(0))[0];

  const totalQuestions = questions.length;
  const percentage = (score / totalQuestions) * 100;
  const isPerfectScore = score === totalQuestions;

  useEffect(() => {
    fetchPastResults();
    if (isPerfectScore) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 4000);
    }

    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, []);

  const fetchPastResults = async () => {
    try {
      const userId = await getUserId();
      const { data, error } = await supabase
        .from('quiz_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('level', currentLevel)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      if (data) setPastResults(data);
    } catch (error) {
      console.error('Error fetching past results:', error);
    }
  };

  const getNextLevel = (): QuizLevel | null => {
    const levels: QuizLevel[] = ['beginner', 'intermediate', 'advanced', 'pro'];
    const currentIndex = levels.indexOf(currentLevel as QuizLevel);
    if (currentIndex < levels.length - 1) {
      return levels[currentIndex + 1];
    }
    return null;
  };

  const handleNextLevel = async () => {
    const nextLevel = getNextLevel();
    if (nextLevel) {
      resetQuiz();
      await startQuiz(nextLevel);
    }
  };

  const handleExit = () => {
    resetQuiz();
    onExit();
  };

  const getPerformanceMessage = () => {
    if (percentage === 100) {
      return 'Perfect Score! Outstanding!';
    } else if (percentage >= 80) {
      return 'Excellent Work!';
    } else if (percentage >= 60) {
      return 'Good Job!';
    } else if (percentage >= 40) {
      return 'Keep Practicing!';
    } else {
      return 'Keep Learning!';
    }
  };

  const getSuggestions = () => {
    const suggestions: string[] = [];

    if (percentage < 100) {
      suggestions.push(
        'Review the explanations for questions you missed to strengthen your understanding.'
      );
    }

    if (percentage < 80) {
      suggestions.push(
        'Consider revisiting fundamental Agile principles and practices.'
      );
      suggestions.push(
        'Practice with real-world scenarios to better apply Agile concepts.'
      );
    }

    if (percentage < 60) {
      suggestions.push(
        'Start with beginner-level resources to build a strong foundation.'
      );
      suggestions.push(
        'Join Agile communities or study groups to learn from others.'
      );
    }

    if (currentLevel === 'beginner' && percentage >= 80) {
      suggestions.push(
        'You\'re ready to tackle intermediate-level questions!'
      );
    }

    if (percentage === 100) {
      suggestions.push(
        'Excellent mastery! Share your knowledge by mentoring others.'
      );
      if (getNextLevel()) {
        suggestions.push('Challenge yourself with the next difficulty level!');
      }
    }

    return suggestions;
  };

  const nextLevel = getNextLevel();
  const nextLevelName =
    nextLevel ? nextLevel.charAt(0).toUpperCase() + nextLevel.slice(1) : '';

  return (
    <SafeAreaView style={styles.container}>
      {showCelebration && isPerfectScore && <CelebrationAnimation />}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View
          style={[styles.resultCard, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.trophyContainer}>
            <View
              style={[
                styles.trophyCircle,
                percentage === 100 && styles.trophyCirclePerfect,
              ]}>
              <Trophy
                size={48}
                color={percentage === 100 ? '#f59e0b' : '#2563eb'}
              />
            </View>
          </View>

          <Text style={styles.messageText}>{getPerformanceMessage()}</Text>

          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{score}</Text>
            <Text style={styles.scoreDivider}>/</Text>
            <Text style={styles.totalText}>{totalQuestions}</Text>
          </View>

          <Text style={styles.percentageText}>{percentage.toFixed(0)}%</Text>

          <View style={styles.levelBadge}>
            <Text style={styles.levelBadgeText}>
              {currentLevel?.toUpperCase()} LEVEL
            </Text>
          </View>
        </Animated.View>

        {pastResults.length > 1 && (
          <View style={styles.chartSection}>
            <View style={styles.sectionHeader}>
              <TrendingUp size={20} color="#2563eb" />
              <Text style={styles.sectionTitle}>Your Progress</Text>
            </View>
            <PerformanceChart data={pastResults} />
          </View>
        )}

        <View style={styles.suggestionsSection}>
          <View style={styles.sectionHeader}>
            <Sparkles size={20} color="#8b5cf6" />
            <Text style={styles.sectionTitle}>Suggestions to Improve</Text>
          </View>
          <View style={styles.suggestionsList}>
            {getSuggestions().map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <View style={styles.suggestionBullet} />
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actionsContainer}>
          {nextLevel && percentage >= 60 && (
            <TouchableOpacity
              style={styles.nextLevelButton}
              onPress={handleNextLevel}>
              <Text style={styles.nextLevelButtonText}>
                Try {nextLevelName} Level
              </Text>
              <ArrowRight size={20} color="#ffffff" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              resetQuiz();
              startQuiz(currentLevel as QuizLevel);
            }}>
            <Text style={styles.retryButtonText}>Retry This Level</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
            <Home size={20} color="#64748b" />
            <Text style={styles.exitButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 24,
  },
  trophyContainer: {
    marginBottom: 16,
  },
  trophyCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trophyCirclePerfect: {
    backgroundColor: '#fef3c7',
  },
  messageText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 24,
    textAlign: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  scoreText: {
    fontSize: 56,
    fontWeight: '700',
    color: '#2563eb',
  },
  scoreDivider: {
    fontSize: 40,
    fontWeight: '300',
    color: '#94a3b8',
    marginHorizontal: 8,
  },
  totalText: {
    fontSize: 40,
    fontWeight: '300',
    color: '#64748b',
  },
  percentageText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 16,
  },
  levelBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  chartSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  suggestionsSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  suggestionsList: {
    gap: 12,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  suggestionBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8b5cf6',
    marginTop: 7,
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  actionsContainer: {
    gap: 12,
  },
  nextLevelButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextLevelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  retryButton: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  exitButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
});
