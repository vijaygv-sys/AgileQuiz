import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useQuiz } from '@/contexts/QuizContext';
import { QuizLevel } from '@/types/database';
import QuizScreen from '@/components/QuizScreen';
import { Trophy, Star, Award, Crown } from 'lucide-react-native';

export default function QuizTab() {
  const { currentLevel, startQuiz, isLoading } = useQuiz();
  const [showQuiz, setShowQuiz] = useState(false);

  const levels = [
    { id: 'beginner' as QuizLevel, title: 'Beginner', color: '#22c55e', icon: Star },
    { id: 'intermediate' as QuizLevel, title: 'Intermediate', color: '#3b82f6', icon: Trophy },
    { id: 'advanced' as QuizLevel, title: 'Advanced', color: '#f59e0b', icon: Award },
    { id: 'pro' as QuizLevel, title: 'Pro', color: '#8b5cf6', icon: Crown },
  ];

  const handleStartQuiz = async (level: QuizLevel) => {
    await startQuiz(level);
    setShowQuiz(true);
  };

  if (showQuiz && currentLevel) {
    return <QuizScreen onExit={() => setShowQuiz(false)} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Agile Quiz</Text>
          <Text style={styles.subtitle}>Master Agile methodologies</Text>
        </View>

        {levels.map((level) => {
          const IconComponent = level.icon;
          return (
            <TouchableOpacity
              key={level.id}
              style={[styles.card, { borderLeftColor: level.color }]}
              onPress={() => handleStartQuiz(level.id)}
              disabled={isLoading}>
              <View style={[styles.iconBox, { backgroundColor: level.color + '20' }]}>
                <IconComponent size={32} color={level.color} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{level.title}</Text>
                <Text style={styles.cardMeta}>5 Questions • 1 Point Each</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, paddingTop: 30 },
  header: { marginBottom: 32 },
  title: { fontSize: 32, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748b' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, flexDirection: 'row', gap: 16, marginBottom: 16, borderLeftWidth: 4, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  iconBox: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  cardContent: { flex: 1, justifyContent: 'center' },
  cardTitle: { fontSize: 20, fontWeight: '600', color: '#0f172a', marginBottom: 4 },
  cardMeta: { fontSize: 12, color: '#94a3b8' },
});
