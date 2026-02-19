import React, { useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { Job } from '../types/api';
import { useLocalStore } from '../store/localStore';
import { JobCard } from './JobCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

interface SwipeDeckProps {
  jobs: Job[];
  onJobsExhausted?: () => void;
}

export const SwipeDeck: React.FC<SwipeDeckProps> = ({ jobs, onJobsExhausted }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const addSwipeIntent = useLocalStore((state) => state.addSwipeIntent);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  const currentJob = jobs[currentIndex];

  const handleSwipeComplete = (action: 'APPLY' | 'DISMISS') => {
    if (!currentJob) return;

    // Add intent to outbox
    addSwipeIntent({
      jobId: currentJob.id,
      action,
    });

    // Move to next card
    const nextIndex = currentIndex + 1;
    if (nextIndex >= jobs.length) {
      onJobsExhausted?.();
    } else {
      setCurrentIndex(nextIndex);
    }

    // Reset animation values
    translateX.value = 0;
    translateY.value = 0;
    rotate.value = 0;
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
      rotate.value = event.translationX / 20; // Subtle rotation
    })
    .onEnd((event) => {
      const shouldSwipeRight = event.translationX > SWIPE_THRESHOLD;
      const shouldSwipeLeft = event.translationX < -SWIPE_THRESHOLD;

      if (shouldSwipeRight) {
        // Swipe right - APPLY
        translateX.value = withTiming(SCREEN_WIDTH + 100, { duration: 300 }, () => {
          runOnJS(handleSwipeComplete)('APPLY');
        });
        translateY.value = withTiming(event.translationY, { duration: 300 });
      } else if (shouldSwipeLeft) {
        // Swipe left - DISMISS
        translateX.value = withTiming(-SCREEN_WIDTH - 100, { duration: 300 }, () => {
          runOnJS(handleSwipeComplete)('DISMISS');
        });
        translateY.value = withTiming(event.translationY, { duration: 300 });
      } else {
        // Snap back
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateZ: `${rotate.value}deg` },
      ],
    };
  });

  const applyOverlayStyle = useAnimatedStyle(() => {
    const opacity = translateX.value > 0 ? translateX.value / SWIPE_THRESHOLD : 0;
    return {
      opacity: Math.min(opacity, 1),
    };
  });

  const dismissOverlayStyle = useAnimatedStyle(() => {
    const opacity = translateX.value < 0 ? -translateX.value / SWIPE_THRESHOLD : 0;
    return {
      opacity: Math.min(opacity, 1),
    };
  });

  if (!currentJob) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Animated.Text style={styles.emptyText}>No more jobs to review</Animated.Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Next card (background) */}
      {jobs[currentIndex + 1] && (
        <View style={[styles.card, styles.nextCard]}>
          <JobCard job={jobs[currentIndex + 1]} />
        </View>
      )}

      {/* Current card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View 
          style={[styles.card, animatedStyle]}
          shouldRasterizeIOS
          renderToHardwareTextureAndroid
        >
          <JobCard job={currentJob} />
          
          {/* Intent Overlays */}
          <Animated.View
            style={[
              styles.intentOverlay,
              styles.applyOverlay,
              applyOverlayStyle,
            ]}
          >
            <Animated.Text style={styles.intentText}>APPLY</Animated.Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.intentOverlay,
              styles.dismissOverlay,
              dismissOverlayStyle,
            ]}
          >
            <Animated.Text style={styles.intentText}>PASS</Animated.Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    position: 'absolute',
    width: SCREEN_WIDTH - 32,
    height: '80%',
  },
  nextCard: {
    opacity: 0.5,
    transform: [{ scale: 0.95 }],
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  intentOverlay: {
    position: 'absolute',
    top: 40,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 4,
  },
  applyOverlay: {
    left: 40,
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  dismissOverlay: {
    right: 40,
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  intentText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
});
