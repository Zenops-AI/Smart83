import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.skeleton,
        animatedStyle,
        {
          width: width as number | `${number}%`,
          height,
          borderRadius,
        },
        style,
      ]}
    />
  );
};

export const JobCardSkeleton: React.FC = () => {
  return (
    <View style={styles.jobCardSkeleton}>
      <SkeletonLoader width="70%" height={24} style={{ marginBottom: 8 }} />
      <SkeletonLoader width="50%" height={16} style={{ marginBottom: 20 }} />
      
      <SkeletonLoader width="100%" height={60} style={{ marginBottom: 12 }} />
      <SkeletonLoader width="100%" height={60} style={{ marginBottom: 12 }} />
      <SkeletonLoader width="100%" height={60} style={{ marginBottom: 20 }} />
      
      <SkeletonLoader width="100%" height={80} style={{ marginBottom: 16 }} />
      
      <SkeletonLoader width="40%" height={16} />
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#e0e0e0',
  },
  jobCardSkeleton: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
});
