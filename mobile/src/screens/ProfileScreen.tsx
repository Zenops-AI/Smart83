import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { mockApiClient } from '../services/mockApiClient';
import type { Profile } from '../types/api';
import { VaultProgress } from '../components/VaultProgress';
import { DocumentSlot } from '../components/DocumentSlot';

export const ProfileScreen: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await mockApiClient.getProfile();
      setProfile(data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateField = async (section: keyof Profile, field: string, value: any) => {
    if (!profile) return;

    const currentSection = profile[section];
    const updatedProfile = {
      ...profile,
      [section]: {
        ...(typeof currentSection === 'object' && currentSection !== null ? currentSection : {}),
        [field]: value,
      },
    };

    setProfile(updatedProfile);

    // Auto-save to backend (debounced in production)
    try {
      await mockApiClient.updateProfile(updatedProfile);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load profile</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Vault Progress */}
      <VaultProgress completionPercentage={profile.completionPercentage} />

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>First Name</Text>
          <TextInput
            style={styles.input}
            value={profile.personalInfo.firstName}
            onChangeText={(value) => updateField('personalInfo', 'firstName', value)}
            placeholder="Enter first name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Last Name</Text>
          <TextInput
            style={styles.input}
            value={profile.personalInfo.lastName}
            onChangeText={(value) => updateField('personalInfo', 'lastName', value)}
            placeholder="Enter last name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>ID Number</Text>
          <TextInput
            style={styles.input}
            value={profile.personalInfo.idNumber}
            onChangeText={(value) => updateField('personalInfo', 'idNumber', value)}
            placeholder="Enter ID number"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={profile.personalInfo.email}
            onChangeText={(value) => updateField('personalInfo', 'email', value)}
            placeholder="Enter email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone</Text>
          <TextInput
            style={styles.input}
            value={profile.personalInfo.phone}
            onChangeText={(value) => updateField('personalInfo', 'phone', value)}
            placeholder="Enter phone number"
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Address */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Street Address</Text>
          <TextInput
            style={styles.input}
            value={profile.address.street}
            onChangeText={(value) => updateField('address', 'street', value)}
            placeholder="Enter street address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>City</Text>
          <TextInput
            style={styles.input}
            value={profile.address.city}
            onChangeText={(value) => updateField('address', 'city', value)}
            placeholder="Enter city"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Province</Text>
          <TextInput
            style={styles.input}
            value={profile.address.province}
            onChangeText={(value) => updateField('address', 'province', value)}
            placeholder="Enter province"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Postal Code</Text>
          <TextInput
            style={styles.input}
            value={profile.address.postalCode}
            onChangeText={(value) => updateField('address', 'postalCode', value)}
            placeholder="Enter postal code"
            keyboardType="numeric"
          />
        </View>
      </View>

      {/* Documents */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Documents</Text>
        <Text style={styles.sectionSubtitle}>
          Upload required documents for Z83 applications
        </Text>

        <DocumentSlot
          type="id"
          label="ID Document"
          document={profile.documents['id']}
        />

        <DocumentSlot
          type="cv"
          label="Curriculum Vitae"
          document={profile.documents['cv']}
        />

        <DocumentSlot
          type="certificate"
          label="Qualifications"
          document={profile.documents['certificate']}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  section: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#444',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a1a',
  },
});
