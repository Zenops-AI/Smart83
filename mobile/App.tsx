import { NavigationContainer } from '@react-navigation/native';
import { linking } from './src/navigation/linking';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClientProvider } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { queryClient } from './src/services/queryClient';
import { Text, View } from 'react-native';
import { syncService } from './src/services/syncService';
import { featureFlags } from './src/services/featureFlags';
import { migrationService } from './src/services/migrationService';
import { performanceMonitoring } from './src/services/performanceMonitoring';
import { useLocalStore } from './src/store/localStore';

// Screens
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { FeedScreen } from './src/screens/FeedScreen';
import { ApplicationsScreen } from './src/screens/ApplicationsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { AiSuggestionsScreen } from './src/screens/AiSuggestionsScreen';
import { AnalyticsDashboardScreen } from './src/screens/AnalyticsDashboardScreen';
import { ChatListScreen } from './src/screens/ChatListScreen';
import { InterviewPrepScreen } from './src/screens/InterviewPrepScreen';
import { NeedsAttentionSheet } from './src/components/NeedsAttentionSheet';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { NetworkStatusBanner } from './src/components/NetworkStatusBanner';
import { getDevicePushToken, registerNotificationListeners } from './src/services/notificationService';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#f0f0f0',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        headerStyle: {
          backgroundColor: '#fff',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#f0f0f0',
        },
        headerTitleStyle: {
          fontSize: 20,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{
          title: 'Job Feed',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🎯</Text>,
        }}
      />
      <Tab.Screen
        name="Applications"
        component={ApplicationsScreen}
        options={{
          title: 'My Applications',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📋</Text>,
        }}
      />
      <Tab.Screen
        name="Messages"
        component={ChatListScreen}
        options={{
          title: 'Messages',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>💬</Text>,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
        }}
      />
      <Tab.Screen
        name="AI Insights"
        component={AiSuggestionsScreen}
        options={{
          title: 'AI Insights',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>✨</Text>,
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsDashboardScreen}
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="InterviewPrep"
        component={InterviewPrepScreen}
        options={{
          title: 'Prep',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🎓</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>⚙️</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

function AuthStack() {
  const [showRegister, setShowRegister] = useState(false);

  return showRegister ? (
    <RegisterScreen
      onRegisterSuccess={() => {
        // Will be handled by App component
      }}
      onNavigateToLogin={() => setShowRegister(false)}
    />
  ) : (
    <LoginScreen
      onLoginSuccess={() => {
        // Will be handled by App component
      }}
      onNavigateToRegister={() => setShowRegister(true)}
    />
  );
}

export default function App() {
  const activeSession = useLocalStore((state) => state.activeSession);
  const hydrateSession = useLocalStore((state) => state.hydrateSession);
  const isAuthenticated = !!activeSession;

  useEffect(() => {
    const initApp = async () => {
      await hydrateSession();
      await migrationService.runMigrations();
      featureFlags.syncWithRemote();
      performanceMonitoring.recordAppStart();
    };
    initApp();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      // Start sync service when user is logged in
      syncService.start();

      // Request push notification permissions and get token
      getDevicePushToken().then((token) => {
        if (token) {
          console.log('Push token obtained:', token);
          // TODO: Send token to backend in Phase 2
        }
      });

      // Register notification listeners
      const unsubscribe = registerNotificationListeners(
        (notification) => {
          console.log('Received notification:', notification);
        },
        (response) => {
          console.log('User tapped notification:', response);
          // TODO: Handle navigation based on notification data
        }
      );

      return () => {
        syncService.stop();
        unsubscribe();
      };
    }
  }, [isAuthenticated]);

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <QueryClientProvider client={queryClient}>
          <NavigationContainer linking={linking as any}>
            <View style={{ flex: 1 }}>
              {isAuthenticated ? <MainTabs /> : <AuthStack />}
              <NeedsAttentionSheet />
              <NetworkStatusBanner />
            </View>
          </NavigationContainer>
        </QueryClientProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
