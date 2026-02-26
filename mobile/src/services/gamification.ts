import { logger } from './logger';
import { analytics } from './analytics';

/**
 * Gamification Service
 * 
 * Implements gamification features to increase user engagement:
 * - Achievement badges
 * - Points and leaderboards
 * - Streaks and milestones
 * - Rewards and incentives
 */

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  earnedDate?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  points: number;
  icon: string;
  unlocked: boolean;
  unlockedDate?: string;
}

export interface UserStats {
  userId: string;
  totalPoints: number;
  level: number;
  streak: number;
  badges: Badge[];
  achievements: Achievement[];
  rank?: number;
}

class GamificationService {
  private userStats: Map<string, UserStats> = new Map();
  private badges: Map<string, Badge> = new Map();
  private achievements: Map<string, Achievement> = new Map();
  private leaderboard: Array<{ userId: string; points: number }> = [];

  constructor() {
    this.initializeBadges();
    this.initializeAchievements();
  }

  /**
   * Initialize predefined badges
   */
  private initializeBadges() {
    const badgesList: Badge[] = [
      {
        id: 'first-application',
        name: 'First Step',
        description: 'Submit your first application',
        icon: '🎯',
        requirement: 'Submit 1 application',
      },
      {
        id: 'five-applications',
        name: 'Active Seeker',
        description: 'Submit 5 applications',
        icon: '⚡',
        requirement: 'Submit 5 applications',
      },
      {
        id: 'ten-applications',
        name: 'Job Hunter',
        description: 'Submit 10 applications',
        icon: '🔥',
        requirement: 'Submit 10 applications',
      },
      {
        id: 'profile-complete',
        name: 'Complete Profile',
        description: 'Complete your profile 100%',
        icon: '✅',
        requirement: 'Complete profile',
      },
      {
        id: 'z83-generated',
        name: 'Form Master',
        description: 'Generate your Z83 form',
        icon: '📝',
        requirement: 'Generate Z83 form',
      },
      {
        id: 'seven-day-streak',
        name: '7-Day Streak',
        description: 'Use the app for 7 consecutive days',
        icon: '🔗',
        requirement: '7-day streak',
      },
    ];

    badgesList.forEach(badge => {
      this.badges.set(badge.id, badge);
    });
  }

  /**
   * Initialize predefined achievements
   */
  private initializeAchievements() {
    const achievementsList: Achievement[] = [
      {
        id: 'quick-start',
        name: 'Quick Start',
        description: 'Complete first application within 24 hours',
        points: 50,
        icon: '🚀',
        unlocked: false,
      },
      {
        id: 'profile-builder',
        name: 'Profile Builder',
        description: 'Upload 3 documents',
        points: 100,
        icon: '🏗️',
        unlocked: false,
      },
      {
        id: 'dedicated-seeker',
        name: 'Dedicated Seeker',
        description: 'Submit 20 applications',
        points: 200,
        icon: '🎖️',
        unlocked: false,
      },
      {
        id: 'consistency-champion',
        name: 'Consistency Champion',
        description: 'Maintain 30-day streak',
        points: 300,
        icon: '🏆',
        unlocked: false,
      },
      {
        id: 'perfect-profile',
        name: 'Perfect Profile',
        description: 'Achieve 100% profile completion',
        points: 150,
        icon: '⭐',
        unlocked: false,
      },
    ];

    achievementsList.forEach(achievement => {
      this.achievements.set(achievement.id, achievement);
    });
  }

  /**
   * Get or create user stats
   */
  getUserStats(userId: string): UserStats {
    if (!this.userStats.has(userId)) {
      this.userStats.set(userId, {
        userId,
        totalPoints: 0,
        level: 1,
        streak: 0,
        badges: [],
        achievements: [],
      });
    }
    return this.userStats.get(userId)!;
  }

  /**
   * Add points to user
   */
  addPoints(userId: string, points: number, reason: string) {
    const stats = this.getUserStats(userId);
    stats.totalPoints += points;

    // Level up every 500 points
    const newLevel = Math.floor(stats.totalPoints / 500) + 1;
    if (newLevel > stats.level) {
      stats.level = newLevel;
      logger.info('User leveled up', { userId, level: newLevel });
      analytics.track('level_up', { userId, level: newLevel });
    }

    logger.info('Points added', { userId, points, reason, totalPoints: stats.totalPoints });
    analytics.track('points_added', { userId, points, reason });
  }

  /**
   * Update user streak
   */
  updateStreak(userId: string, active: boolean) {
    const stats = this.getUserStats(userId);
    if (active) {
      stats.streak += 1;
      logger.info('Streak updated', { userId, streak: stats.streak });
    } else {
      stats.streak = 0;
    }
  }

  /**
   * Unlock badge
   */
  unlockBadge(userId: string, badgeId: string) {
    const stats = this.getUserStats(userId);
    const badge = this.badges.get(badgeId);

    if (!badge) {
      logger.warn('Badge not found', { badgeId });
      return;
    }

    // Check if already unlocked
    if (stats.badges.find(b => b.id === badgeId)) {
      return;
    }

    const unlockedBadge = { ...badge, earnedDate: new Date().toISOString() };
    stats.badges.push(unlockedBadge);

    logger.info('Badge unlocked', { userId, badgeId, name: badge.name });
    analytics.track('badge_unlocked', { userId, badgeId, name: badge.name });
  }

  /**
   * Unlock achievement
   */
  unlockAchievement(userId: string, achievementId: string) {
    const stats = this.getUserStats(userId);
    const achievement = this.achievements.get(achievementId);

    if (!achievement) {
      logger.warn('Achievement not found', { achievementId });
      return;
    }

    // Check if already unlocked
    const existingAchievement = stats.achievements.find(a => a.id === achievementId);
    if (existingAchievement?.unlocked) {
      return;
    }

    const unlockedAchievement = {
      ...achievement,
      unlocked: true,
      unlockedDate: new Date().toISOString(),
    };

    if (existingAchievement) {
      Object.assign(existingAchievement, unlockedAchievement);
    } else {
      stats.achievements.push(unlockedAchievement);
    }

    // Add points
    this.addPoints(userId, achievement.points, `Achievement: ${achievement.name}`);

    logger.info('Achievement unlocked', { userId, achievementId, name: achievement.name });
    analytics.track('achievement_unlocked', { userId, achievementId, name: achievement.name });
  }

  /**
   * Get leaderboard
   */
  getLeaderboard(limit: number = 10): Array<{ rank: number; userId: string; points: number; level: number }> {
    const leaderboard = Array.from(this.userStats.values())
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .slice(0, limit)
      .map((stats, index) => ({
        rank: index + 1,
        userId: stats.userId,
        points: stats.totalPoints,
        level: stats.level,
      }));

    return leaderboard;
  }

  /**
   * Get user rank
   */
  getUserRank(userId: string): number {
    const leaderboard = Array.from(this.userStats.values()).sort((a, b) => b.totalPoints - a.totalPoints);
    return leaderboard.findIndex(s => s.userId === userId) + 1;
  }

  /**
   * Get badge by ID
   */
  getBadge(badgeId: string): Badge | undefined {
    return this.badges.get(badgeId);
  }

  /**
   * Get all badges
   */
  getAllBadges(): Badge[] {
    return Array.from(this.badges.values());
  }

  /**
   * Get achievement by ID
   */
  getAchievement(achievementId: string): Achievement | undefined {
    return this.achievements.get(achievementId);
  }

  /**
   * Get all achievements
   */
  getAllAchievements(): Achievement[] {
    return Array.from(this.achievements.values());
  }

  /**
   * Get user progress
   */
  getUserProgress(userId: string) {
    const stats = this.getUserStats(userId);
    const rank = this.getUserRank(userId);

    return {
      ...stats,
      rank,
      nextLevelPoints: (stats.level * 500) - stats.totalPoints,
      badgesEarned: stats.badges.length,
      achievementsUnlocked: stats.achievements.filter(a => a.unlocked).length,
    };
  }

  /**
   * Reset for testing
   */
  reset() {
    this.userStats.clear();
    logger.info('Gamification service reset');
  }
}

// Export singleton
export const gamification = new GamificationService();

/**
 * React hook for gamification
 */
export const useGamification = (userId: string) => {
  const stats = gamification.getUserStats(userId);
  const progress = gamification.getUserProgress(userId);

  return {
    stats,
    progress,
    addPoints: (points: number, reason: string) => gamification.addPoints(userId, points, reason),
    unlockBadge: (badgeId: string) => gamification.unlockBadge(userId, badgeId),
    unlockAchievement: (achievementId: string) => gamification.unlockAchievement(userId, achievementId),
    updateStreak: (active: boolean) => gamification.updateStreak(userId, active),
  };
};
