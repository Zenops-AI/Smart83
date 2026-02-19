import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface VaultProgressProps {
  completionPercentage: number;
}

export const VaultProgress: React.FC<VaultProgressProps> = ({ completionPercentage }) => {
  const getProgressColor = (percentage: number) => {
    if (percentage < 30) return '#EF4444';
    if (percentage < 70) return '#F59E0B';
    return '#10B981';
  };

  const getProgressMessage = (percentage: number) => {
    if (percentage < 30) return 'Get started with your profile';
    if (percentage < 70) return 'You\'re making progress!';
    if (percentage < 100) return 'Almost there!';
    return 'Profile complete!';
  };

  const progressColor = getProgressColor(completionPercentage);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile Completion</Text>
        <Text style={[styles.percentage, { color: progressColor }]}>
          {completionPercentage}%
        </Text>
      </View>

      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${completionPercentage}%`,
              backgroundColor: progressColor,
            },
          ]}
        />
      </View>

      <Text style={styles.message}>{getProgressMessage(completionPercentage)}</Text>

      {completionPercentage < 100 && (
        <View style={styles.requirements}>
          <Text style={styles.requirementsTitle}>To complete your profile:</Text>
          <Text style={styles.requirementItem}>• Fill in all personal information</Text>
          <Text style={styles.requirementItem}>• Add your address details</Text>
          <Text style={styles.requirementItem}>• Upload required documents</Text>
          <Text style={styles.requirementItem}>• Add education and experience</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  percentage: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 6,
  },
  message: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  requirements: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#444',
    marginBottom: 8,
  },
  requirementItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
});
