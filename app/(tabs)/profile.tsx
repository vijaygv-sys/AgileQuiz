import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import { supabase } from '@/lib/supabase';
import { QuizSession, QuizLevel } from '@/types/database';
import { useQuiz } from '@/contexts/QuizContext';
import { User, Award, Target, TrendingUp } from 'lucide-react-native';

export default function ProfileTab() {
  const [sessions, setSessions] = useState<QuizSession[]>([]);
  const [loading, setLoading] = useState(true);
  const { getUserId } = useQuiz();

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const userId = await getUserId();
      const { data } = await supabase.from('quiz_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false });
      if (data) setSessions(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStats = () => {
    if (!sessions.length) return null;
    const total = sessions.length;
    const totalScore = sessions.reduce((s, x) => s + x.score, 0);
    const totalPossible = sessions.reduce((s, x) => s + x.total_questions, 0);
    const percentage = Math.round((totalScore / totalPossible) * 100);
    const perfect = sessions.filter(x => x.score === x.total_questions).length;

    return { total, percentage, perfect };
  };

  const stats = getStats();

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View></SafeAreaView>;

  if (!stats) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Profile</Text>
          </View>
          <View style={styles.empty}>
            <User size={48} color="#cbd5e1" />
            <Text style={styles.emptyText}>No data yet. Start a quiz!</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Your Agile learning stats</Text>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Overall Performance</Text>
          <Text style={styles.mainValue}>{stats.percentage}%</Text>
          <Text style={styles.mainLabel}>Success Rate</Text>
          <View style={styles.statsGrid}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Quizzes Taken</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stats.perfect}</Text>
              <Text style={styles.statLabel}>Perfect Scores</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Level Performance</Text>
          {(['beginner', 'intermediate', 'advanced', 'pro'] as QuizLevel[]).map((level) => {
            const levelSessions = sessions.filter(s => s.level === level);
            if (!levelSessions.length) return null;
            const avgScore = Math.round((levelSessions.reduce((s, x) => s + x.score, 0) / (levelSessions.length * 5)) * 100);
            const colors: any = { beginner: '#22c55e', intermediate: '#3b82f6', advanced: '#f59e0b', pro: '#8b5cf6' };
            return (
              <View key={level} style={[styles.levelItem, { borderLeftColor: colors[level] }]}>
                <Text style={styles.levelName}>{level.charAt(0).toUpperCase() + level.slice(1)}</Text>
                <Text style={styles.levelScore}>{avgScore}% Avg</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingTop: 30 },
  header: { marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748b' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, color: '#94a3b8', marginTop: 12 },
  statsCard: { backgroundColor: '#fff', borderRadius: 16, padding: 24, marginBottom: 24, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 16 },
  mainValue: { fontSize: 48, fontWeight: '700', color: '#2563eb', textAlign: 'center', marginBottom: 8 },
  mainLabel: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 20, borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 20 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#64748b' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#0f172a', marginBottom: 12 },
  levelItem: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderLeftWidth: 4, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  levelName: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  levelScore: { fontSize: 16, fontWeight: '700', color: '#2563eb' },
});
