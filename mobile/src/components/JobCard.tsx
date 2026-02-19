import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { Job } from '../types/api';

interface JobCardProps {
  job: Job;
}

export const JobCard: React.FC<JobCardProps> = React.memo(({ job }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const flipRotation = useSharedValue(0);

  const formatSalary = (min: number, max: number, currency: string) => {
    const formatNumber = (num: number) => {
      return (num / 1000).toFixed(0) + 'k';
    };
    return `${currency} ${formatNumber(min)} - ${formatNumber(max)}`;
  };

  const handleFlip = () => {
    flipRotation.value = withTiming(isFlipped ? 0 : 180, { duration: 600 });
    setIsFlipped(!isFlipped);
  };

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(flipRotation.value, [0, 180], [0, 180]);
    return {
      transform: [{ rotateY: `${rotateValue}deg` }],
      backfaceVisibility: 'hidden',
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(flipRotation.value, [0, 180], [180, 360]);
    return {
      transform: [{ rotateY: `${rotateValue}deg` }],
      backfaceVisibility: 'hidden',
    };
  });

  return (
    <Pressable onPress={handleFlip} style={styles.container}>
      {/* Front of Card */}
      <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.company}>{job.company}</Text>
        </View>

        {/* Core Triad */}
        <View style={styles.triad}>
          <View style={styles.triadItem}>
            <Text style={styles.triadLabel}>💰 Salary</Text>
            <Text style={styles.triadValue}>
              {formatSalary(job.salary.min, job.salary.max, job.salary.currency)}
            </Text>
          </View>

          <View style={styles.triadItem}>
            <Text style={styles.triadLabel}>📍 Location</Text>
            <Text style={styles.triadValue}>
              {job.location.city}, {job.location.province}
            </Text>
          </View>

          <View style={styles.triadItem}>
            <Text style={styles.triadLabel}>📋 Compliance</Text>
            <View style={styles.badges}>
              {job.complianceBadges.map((badge, index) => (
                <View key={index} style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description} numberOfLines={4}>
            {job.description}
          </Text>
        </View>

        {/* Closing Date */}
        <View style={styles.footer}>
          <Text style={styles.closingDate}>
            Closing: {new Date(job.closingDate).toLocaleDateString()}
          </Text>
          <Text style={styles.tapHint}>Tap to see requirements →</Text>
        </View>
      </Animated.View>

      {/* Back of Card */}
      <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
        <View style={styles.header}>
          <Text style={styles.title}>Requirements & Details</Text>
          <Text style={styles.company}>{job.title}</Text>
        </View>

        {/* Requirements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Requirements</Text>
          {job.requirements.map((req, index) => (
            <View key={index} style={styles.requirementItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.requirement}>{req}</Text>
            </View>
          ))}
        </View>

        {/* Additional Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ Additional Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Reference:</Text>
            <Text style={styles.infoValue}>{job.id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Z83 Required:</Text>
            <Text style={styles.infoValue}>{job.requiresZ83 ? 'Yes' : 'No'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Closing Date:</Text>
            <Text style={styles.infoValue}>
              {new Date(job.closingDate).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.tapHint}>← Tap to go back</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}, (prevProps, nextProps) => {
  return prevProps.job.id === nextProps.job.id;
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardFront: {
    zIndex: 2,
  },
  cardBack: {
    zIndex: 1,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  company: {
    fontSize: 14,
    color: '#666',
  },
  triad: {
    gap: 16,
    marginBottom: 24,
  },
  triadItem: {
    gap: 4,
  },
  triadLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  triadValue: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  badge: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  requirementItem: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingRight: 8,
  },
  bullet: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: 'bold',
    marginRight: 8,
    marginTop: 2,
  },
  requirement: {
    flex: 1,
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closingDate: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tapHint: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '500',
  },
});
