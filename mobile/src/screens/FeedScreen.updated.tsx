/**
 * FeedScreen - Updated to use tRPC instead of mock API
 * 
 * This is the updated version that replaces mockApiClient with real tRPC calls.
 * Replace the existing FeedScreen.tsx with this version.
 */

import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { trpc, queryClient } from '../services/trpcClient';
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

  // Use tRPC to fetch jobs from the real backend
  const { data: jobFeed, isLoading, error } = trpc.jobs.list.useQuery({
    limit: 10,
    requiresZ83: filters.requiresZ83Only ? true : undefined,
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
          onPress={() => queryClient.invalidateQueries({ queryKey: ['jobs', 'list'] })}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!jobFeed || jobFeed.length === 0) {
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
      {showFilters ? (
        <JobFilters
          onApplyFilters={handleApplyFilters}
          onClose={() => setShowFilters(false)}
        />
      ) : (
        <>
          <SwipeDeck jobs={jobFeed as any} />
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setShowFilters(true)}
          >
            <Text style={styles.filterButtonText}>⚙️ Filters</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000',
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
  },
  filterButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  filterButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
