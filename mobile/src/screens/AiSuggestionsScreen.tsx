import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { aiSuggestions, CareerInsight } from '../services/aiSuggestions';
import { useLocalStore } from '../store/localStore';

export const AiSuggestionsScreen: React.FC = () => {
  const activeSession = useLocalStore((state) => state.activeSession);
  const userId = activeSession?.user?.id || 'guest';

  const { data: insights, isLoading } = useQuery({
    queryKey: ['careerInsights', userId],
    queryFn: () => aiSuggestions.getCareerInsights(userId),
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Analyzing your career path...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>AI Career Insights</Text>
        <Text style={styles.subtitle}>Personalized recommendations based on your profile</Text>
      </View>

      {insights?.map((insight, index) => (
        <View key={index} style={styles.card}>
          <View style={[styles.badge, { backgroundColor: getBadgeColor(insight.type) }]}>
            <Text style={styles.badgeText}>{insight.type}</Text>
          </View>
          <Text style={styles.cardTitle}>{insight.title}</Text>
          <Text style={styles.cardDescription}>{insight.description}</Text>
          <View style={styles.footer}>
            <Text style={styles.confidence}>
              Confidence: {(insight.confidence * 100).toFixed(0)}%
            </Text>
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.actionButton}>
        <Text style={styles.actionButtonText}>Optimize My Profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const getBadgeColor = (type: CareerInsight['type']) => {
  switch (type) {
    case 'MATCH': return '#10B981';
    case 'SKILL_GAP': return '#F59E0B';
    case 'OPPORTUNITY': return '#3B82F6';
    default: return '#6B7280';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 16,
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  confidence: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  actionButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
