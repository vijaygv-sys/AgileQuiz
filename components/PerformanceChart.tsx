import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { QuizSession } from '@/types/database';
import Svg, { Line, Circle, Polyline } from 'react-native-svg';

interface PerformanceChartProps {
  data: QuizSession[];
}

const CHART_WIDTH = Dimensions.get('window').width - 80;
const CHART_HEIGHT = 200;
const PADDING = 20;

export default function PerformanceChart({ data }: PerformanceChartProps) {
  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No data available yet</Text>
      </View>
    );
  }

  const recentData = data.slice(0, 10).reverse();
  const maxScore = 5;

  const getPoints = () => {
    const chartWidth = CHART_WIDTH - PADDING * 2;
    const chartHeight = CHART_HEIGHT - PADDING * 2;
    const xStep = chartWidth / Math.max(recentData.length - 1, 1);

    return recentData.map((session, index) => {
      const x = PADDING + index * xStep;
      const y = PADDING + chartHeight - (session.score / maxScore) * chartHeight;
      return { x, y, score: session.score };
    });
  };

  const points = getPoints();
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  const average =
    recentData.reduce((sum, session) => sum + session.score, 0) /
    recentData.length;
  const trend =
    recentData.length > 1
      ? recentData[recentData.length - 1].score - recentData[0].score
      : 0;

  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{average.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Average Score</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, trend > 0 && styles.statPositive]}>
            {trend > 0 ? '+' : ''}
            {trend.toFixed(1)}
          </Text>
          <Text style={styles.statLabel}>Trend</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{recentData.length}</Text>
          <Text style={styles.statLabel}>Attempts</Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const y =
              PADDING +
              (CHART_HEIGHT - PADDING * 2) -
              (tick / maxScore) * (CHART_HEIGHT - PADDING * 2);
            return (
              <Line
                key={tick}
                x1={PADDING}
                y1={y}
                x2={CHART_WIDTH - PADDING}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            );
          })}

          <Polyline
            points={polylinePoints}
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((point, index) => (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r="5"
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}
        </Svg>

        <View style={styles.yAxisLabels}>
          {[5, 4, 3, 2, 1, 0].map((tick) => (
            <Text key={tick} style={styles.yAxisLabel}>
              {tick}
            </Text>
          ))}
        </View>

        <View style={styles.xAxisLabels}>
          {recentData.map((_, index) => (
            <Text key={index} style={styles.xAxisLabel}>
              {index + 1}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  statPositive: {
    color: '#22c55e',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  chartContainer: {
    position: 'relative',
  },
  yAxisLabels: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    justifyContent: 'space-between',
  },
  yAxisLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
  },
  xAxisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    paddingHorizontal: PADDING,
  },
  xAxisLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
  },
  emptyContainer: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
  },
});
