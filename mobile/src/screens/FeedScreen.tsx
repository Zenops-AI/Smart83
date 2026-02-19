import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { mockApiClient } from '../services/mockApiClient';
import { queryClient } from '../services/queryClient';
import { SwipeDeck } from '../components/SwipeDeck';
import { JobFilters, JobFilterOptions } from '../components/JobFilters';
import { featureFlags } from '../services/featureFlags';
import { imageCaching } from '../services/imageCaching';
import { useLocalStore } from '../store/localStore';

export const FeedScreen: React.FC = () => {
  const activeSession = useLocalStore((state) => state.activeSession);
  const isAiSuggestionsEnabled = featureFlags.isEnabled('ai_career_suggestions', activeSession?.user?.id);
  
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<JobFilterOptions>({
    searchQuery: '',
    provinces: [],
    salaryMin: null,
    salaryMax: null,
    requiresZ83Only: false,
  });

  const { data: jobFeed, isLoading, error } = useQuery({
    queryKey: ['jobFeed', filters],
    queryFn: async () => {
      const response = await mockApiClient.getJobFeed(10);
      // Prefetch company logos if they exist
      const logos = response.jobs
        .map(job => (job as any).companyLogo)
        .filter(Boolean);
      if (logos.length > 0) {
        imageCaching.prefetchImages(logos);
      }
      return response;
    },
  });

  const handleApplyFilters = (newFilters: JobFilterOptions) => {
    setFilters(newFilters);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Finding the best opportunities for you...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>📡</Text>
        <Text style={styles.errorTitle}>Connection Issue</Text>
        <Text style={styles.errorText}>
          We're having trouble reaching the server. Your offline swipes are still safe!
        </Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => queryClient.invalidateQueries({ queryKey: ['jobFeed'] })}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!jobFeed || jobFeed.jobs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🎯</Text>
        <Text style={styles.emptyTitle}>No Jobs Available</Text>
        <Text style={styles.emptyText}>
          Check back later for new opportunities
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with AI Badge */}
      <View style={styles.header}>
        <Text style={styles.title}>Job Feed</Text>
        {isAiSuggestionsEnabled && (
          <View style={styles.aiBadge}>
            <Text style={styles.aiBadgeText}>AI Optimized</Text>
          </View>
        )}
      </View>

      {/* Filter Button */}
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setShowFilters(true)}
      >
        <Text style={styles.filterIcon}>🔍</Text>
        <Text style={styles.filterText}>Filters</Text>
      </TouchableOpacity>

      <SwipeDeck
        jobs={jobFeed.jobs}
        onJobsExhausted={() => {
          console.log('All jobs reviewed!');
        }}
      />

      <JobFilters
        visible={showFilters}
        filters={filters}
        onApply={handleApplyFilters}
        onClose={() => setShowFilters(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  aiBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  aiBadgeText: {
    color: '#1976D2',
    fontSize: 12,
    fontWeight: '600',
  },
  filterButton: {
    position: 'absolute',
    top: 65,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 10,
  },
  filterIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f5f5f5',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f5f5f5',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
