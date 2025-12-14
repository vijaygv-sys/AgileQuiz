import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import { supabase } from '@/lib/supabase';
import { QuizSession } from '@/types/database';
import { useQuiz } from '@/contexts/QuizContext';
import { Trophy, Calendar } from 'lucide-react-native';

export default function HistoryTab() {
  const [sessions, setSessions] = useState<QuizSession[]>([]);
  const [loading, setLoading] = useState(true);
  const { getUserId } = useQuiz();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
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

  const getLevelColor = (level: string) => {
    const colors: any = { beginner: '#22c55e', intermediate: '#3b82f6', advanced: '#f59e0b', pro: '#8b5cf6' };
    return colors[level] || '#64748b';
  };

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Quiz History</Text>
          <Text style={styles.subtitle}>Your learning progress</Text>
        </View>

        {sessions.length === 0 ? (
          <View style={styles.empty}>
            <Trophy size={48} color="#cbd5e1" />
            <Text style={styles.emptyText}>No quiz history yet</Text>
          </View>
        ) : (
          sessions.map((s) => (
            <View key={s.id} style={[styles.item, { borderLeftColor: getLevelColor(s.level) }]}>
              <View style={styles.itemTop}>
                <Text style={styles.itemLevel}>{s.level.charAt(0).toUpperCase() + s.level.slice(1)}</Text>
                <Text style={styles.itemDate}>{new Date(s.created_at).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.itemScore}>{s.score}/{s.total_questions} ({Math.round((s.score / s.total_questions) * 100)}%)</Text>
            </View>
          ))
        )}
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
  item: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderLeftWidth: 4, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemLevel: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  itemDate: { fontSize: 12, color: '#94a3b8' },
  itemScore: { fontSize: 18, fontWeight: '700', color: '#2563eb' },
});
