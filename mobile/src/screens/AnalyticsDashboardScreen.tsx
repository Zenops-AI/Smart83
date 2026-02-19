import React from 'react';
import { StyleSheet, Text, View, ScrollView, Dimensions } from 'react-native';
import { useLocalStore } from '../store/localStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const AnalyticsDashboardScreen: React.FC = () => {
  const swipeOutbox = useLocalStore((state) => state.swipeOutbox);
  
  // Mock data for visualization
  const stats = [
    { label: 'Total Swipes', value: swipeOutbox.length + 142, color: '#4F46E5' },
    { label: 'Applications', value: 28, color: '#10B981' },
    { label: 'Profile Score', value: '85%', color: '#F59E0B' },
    { label: 'Response Rate', value: '12%', color: '#3B82F6' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Activity</Text>
        <Text style={styles.subtitle}>Insights into your job search progress</Text>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statCard}>
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Progress</Text>
        <View style={styles.chartPlaceholder}>
          <View style={styles.chartBars}>
            {[40, 70, 55, 90, 65, 80, 45].map((height, i) => (
              <View key={i} style={[styles.bar, { height: `${height}%` }]} />
            ))}
          </View>
          <View style={styles.chartLabels}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
              <Text key={i} style={styles.chartLabel}>{day}</Text>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Categories</Text>
        <View style={styles.categoryList}>
          {[
            { name: 'Administration', count: 12, percent: 0.6 },
            { name: 'Healthcare', count: 8, percent: 0.4 },
            { name: 'Education', count: 5, percent: 0.25 },
          ].map((cat, i) => (
            <View key={i} style={styles.categoryItem}>
              <View style={styles.categoryHeader}>
                <Text style={styles.categoryName}>{cat.name}</Text>
                <Text style={styles.categoryCount}>{cat.count} swipes</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${cat.percent * 100}%` }]} />
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    width: (SCREEN_WIDTH - 56) / 2,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  chartPlaceholder: {
    height: 200,
    justifyContent: 'flex-end',
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    paddingHorizontal: 10,
  },
  bar: {
    width: 20,
    backgroundColor: '#4F46E5',
    borderRadius: 4,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingHorizontal: 10,
  },
  chartLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    width: 20,
    textAlign: 'center',
  },
  categoryList: {
    gap: 16,
  },
  categoryItem: {
    gap: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  categoryCount: {
    fontSize: 13,
    color: '#6B7280',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 4,
  },
});
