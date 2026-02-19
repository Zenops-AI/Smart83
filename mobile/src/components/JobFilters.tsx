import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AnimatedButton } from './AnimatedButton';

export interface JobFilterOptions {
  searchQuery: string;
  provinces: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  requiresZ83Only: boolean;
}

interface JobFiltersProps {
  visible: boolean;
  filters: JobFilterOptions;
  onApply: (filters: JobFilterOptions) => void;
  onClose: () => void;
}

const PROVINCES = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
];

export const JobFilters: React.FC<JobFiltersProps> = ({
  visible,
  filters,
  onApply,
  onClose,
}) => {
  const [localFilters, setLocalFilters] = useState<JobFilterOptions>(filters);

  const toggleProvince = (province: string) => {
    const newProvinces = localFilters.provinces.includes(province)
      ? localFilters.provinces.filter((p) => p !== province)
      : [...localFilters.provinces, province];

    setLocalFilters({ ...localFilters, provinces: newProvinces });
  };

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: JobFilterOptions = {
      searchQuery: '',
      provinces: [],
      salaryMin: null,
      salaryMax: null,
      requiresZ83Only: false,
    };
    setLocalFilters(resetFilters);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Filter Jobs</Text>
          <TouchableOpacity onPress={handleReset}>
            <Text style={styles.resetButton}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Search */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Search</Text>
            <TextInput
              style={styles.searchInput}
              value={localFilters.searchQuery}
              onChangeText={(text) =>
                setLocalFilters({ ...localFilters, searchQuery: text })
              }
              placeholder="Job title, company, keywords..."
              placeholderTextColor="#999"
            />
          </View>

          {/* Provinces */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            <View style={styles.chipContainer}>
              {PROVINCES.map((province) => (
                <TouchableOpacity
                  key={province}
                  style={[
                    styles.chip,
                    localFilters.provinces.includes(province) && styles.chipActive,
                  ]}
                  onPress={() => toggleProvince(province)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      localFilters.provinces.includes(province) && styles.chipTextActive,
                    ]}
                  >
                    {province}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Salary Range */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salary Range (ZAR per year)</Text>
            <View style={styles.salaryInputs}>
              <View style={styles.salaryInputContainer}>
                <Text style={styles.salaryLabel}>Min</Text>
                <TextInput
                  style={styles.salaryInput}
                  value={localFilters.salaryMin?.toString() || ''}
                  onChangeText={(text) =>
                    setLocalFilters({
                      ...localFilters,
                      salaryMin: text ? parseInt(text) : null,
                    })
                  }
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
              </View>

              <Text style={styles.salaryDivider}>-</Text>

              <View style={styles.salaryInputContainer}>
                <Text style={styles.salaryLabel}>Max</Text>
                <TextInput
                  style={styles.salaryInput}
                  value={localFilters.salaryMax?.toString() || ''}
                  onChangeText={(text) =>
                    setLocalFilters({
                      ...localFilters,
                      salaryMax: text ? parseInt(text) : null,
                    })
                  }
                  placeholder="No limit"
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
              </View>
            </View>
          </View>

          {/* Z83 Filter */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() =>
                setLocalFilters({
                  ...localFilters,
                  requiresZ83Only: !localFilters.requiresZ83Only,
                })
              }
            >
              <View
                style={[
                  styles.checkbox,
                  localFilters.requiresZ83Only && styles.checkboxActive,
                ]}
              >
                {localFilters.requiresZ83Only && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.checkboxLabel}>
                <Text style={styles.checkboxText}>Z83 Required Only</Text>
                <Text style={styles.checkboxDescription}>
                  Show only jobs that require Z83 form
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <AnimatedButton
            title="Apply Filters"
            variant="primary"
            onPress={handleApply}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeButton: {
    fontSize: 24,
    color: '#666',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  resetButton: {
    fontSize: 16,
    color: '#4F46E5',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a1a',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  chipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  chipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#fff',
  },
  salaryInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  salaryInputContainer: {
    flex: 1,
  },
  salaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  salaryInput: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a1a',
  },
  salaryDivider: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    flex: 1,
  },
  checkboxText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  checkboxDescription: {
    fontSize: 13,
    color: '#666',
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
});
