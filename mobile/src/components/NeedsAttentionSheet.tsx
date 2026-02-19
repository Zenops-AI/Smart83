import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalStore } from '../store/localStore';
import { mockApiClient } from '../services/mockApiClient';

export const NeedsAttentionSheet: React.FC = () => {
  const { needsAttentionSheet, hideNeedsAttentionSheet, updateSwipeIntent } = useLocalStore();
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!needsAttentionSheet || !needsAttentionSheet.visible) {
    return null;
  }

  const handleSubmit = async () => {
    if (!inputValue.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Update the swipe intent with the missing information
      if (needsAttentionSheet?.intentId) {
        // Retry the submission with the new data
        await mockApiClient.submitSwipeIntent(
          needsAttentionSheet.intentId,
          'APPLY'
        );

        // Mark as synced
        updateSwipeIntent(needsAttentionSheet?.intentId || '', { status: 'synced' });
      }

      // Close the sheet
      hideNeedsAttentionSheet();
      setInputValue('');
    } catch (error: any) {
      console.error('Failed to submit:', error);
      // Keep the sheet open so user can try again
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDismiss = () => {
    // Mark the intent as failed so it doesn't keep retrying
    if (needsAttentionSheet?.intentId) {
      updateSwipeIntent(needsAttentionSheet.intentId, { status: 'failed' });
    }
    hideNeedsAttentionSheet();
    setInputValue('');
  };

  return (
    <Modal
      visible={needsAttentionSheet.visible}
      transparent
      animationType="slide"
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>⚠️ Attention Required</Text>
            <TouchableOpacity onPress={handleDismiss} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Message */}
          <Text style={styles.message}>{needsAttentionSheet.message}</Text>

          {/* Input Field */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>
              {needsAttentionSheet?.field?.replace(/_/g, ' ').toUpperCase() || 'REQUIRED FIELD'}
            </Text>
            <TextInput
              style={styles.input}
              value={inputValue}
              onChangeText={setInputValue}
              placeholder={`Enter ${needsAttentionSheet?.field || 'value'}`}
              autoFocus
              editable={!isSubmitting}
            />
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.dismissButton]}
              onPress={handleDismiss}
              disabled={isSubmitting}
            >
              <Text style={styles.dismissButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.submitButton,
                (!inputValue.trim() || isSubmitting) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!inputValue.trim() || isSubmitting}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  message: {
    fontSize: 16,
    color: '#444',
    lineHeight: 24,
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#444',
    marginBottom: 8,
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
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  dismissButton: {
    backgroundColor: '#f0f0f0',
  },
  dismissButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  submitButton: {
    backgroundColor: '#4F46E5',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
