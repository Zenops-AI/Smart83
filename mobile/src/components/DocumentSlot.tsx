import * as DocumentPicker from 'expo-document-picker';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Document } from '../types/api';
import { mockApiClient } from '../services/mockApiClient';

interface DocumentSlotProps {
  type: 'id' | 'certificate' | 'cv' | 'other';
  label: string;
  document?: Document;
}

export const DocumentSlot: React.FC<DocumentSlotProps> = ({ type, label, document }) => {
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'uploaded' | 'error'>('idle');
  const [localDocument, setLocalDocument] = useState<Document | undefined>(document);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];

      // Start upload
      setUploadStatus('uploading');

      try {
        // Simulate upload to backend
        const uploadResult = await mockApiClient.uploadDocument(file, type);

        // Update local state
        const newDocument: Document = {
          id: uploadResult.documentId,
          type,
          name: file.name,
          url: uploadResult.url,
          status: 'verified',
          uploadedAt: new Date().toISOString(),
        };

        setLocalDocument(newDocument);
        setUploadStatus('uploaded');
      } catch (error: any) {
        setUploadStatus('error');
        Alert.alert('Upload Failed', error.message || 'Failed to upload document');
      }
    } catch (error) {
      console.error('Document picker error:', error);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'verified':
        return '#10B981';
      case 'uploading':
        return '#F59E0B';
      case 'expired':
      case 'rejected':
        return '#EF4444';
      default:
        return '#666';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'verified':
        return '✓ Verified';
      case 'uploading':
        return 'Uploading...';
      case 'expired':
        return '⚠ Expired';
      case 'rejected':
        return '✗ Rejected';
      default:
        return 'Not uploaded';
    }
  };

  const currentStatus = uploadStatus === 'uploading' ? 'uploading' : localDocument?.status;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.status, { color: getStatusColor(currentStatus) }]}>
          {getStatusText(currentStatus)}
        </Text>
      </View>

      {localDocument && uploadStatus !== 'uploading' ? (
        <View style={styles.documentInfo}>
          <Text style={styles.documentName} numberOfLines={1}>
            📄 {localDocument.name}
          </Text>
          <TouchableOpacity style={styles.replaceButton} onPress={handlePickDocument}>
            <Text style={styles.replaceButtonText}>Replace</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[
            styles.uploadButton,
            uploadStatus === 'uploading' && styles.uploadButtonDisabled,
          ]}
          onPress={handlePickDocument}
          disabled={uploadStatus === 'uploading'}
        >
          {uploadStatus === 'uploading' ? (
            <>
              <ActivityIndicator size="small" color="#4F46E5" />
              <Text style={styles.uploadButtonText}>Uploading...</Text>
            </>
          ) : (
            <>
              <Text style={styles.uploadIcon}>📤</Text>
              <Text style={styles.uploadButtonText}>Upload {label}</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#444',
  },
  status: {
    fontSize: 13,
    fontWeight: '500',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 20,
    gap: 8,
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadIcon: {
    fontSize: 24,
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: 12,
    padding: 12,
  },
  documentName: {
    flex: 1,
    fontSize: 14,
    color: '#1a1a1a',
    marginRight: 12,
  },
  replaceButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#4F46E5',
    borderRadius: 8,
  },
  replaceButtonText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
  },
});
