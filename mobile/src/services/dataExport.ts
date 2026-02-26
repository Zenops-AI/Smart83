import { Share } from 'react-native';
import { useLocalStore } from '../store/localStore';
import { logger } from './logger';

/**
 * Data Export Service
 * 
 * Allows users to export their data in various formats
 * Supports GDPR data export requirements
 */

interface ExportData {
  exportDate: string;
  swipeHistory: any[];
}

class DataExportService {
  /**
   * Export user data as JSON
   */
  async exportAsJSON(): Promise<string> {
    try {
      const store = useLocalStore.getState();
      
      const exportData: ExportData = {
        exportDate: new Date().toISOString(),
        swipeHistory: store.swipeOutbox || [],
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      logger.info('Data exported as JSON', { size: jsonString.length });
      
      return jsonString;
    } catch (error) {
      logger.error('Failed to export data as JSON', error as Error);
      throw error;
    }
  }

  /**
   * Export user data as CSV
   */
  async exportAsCSV(): Promise<string> {
    try {
      const store = useLocalStore.getState();
      
      let csv = 'Smart83 Data Export\n';
      csv += `Export Date: ${new Date().toISOString()}\n\n`;

      csv += 'SWIPE HISTORY\n';
      csv += 'Job ID,Action,Timestamp\n';
      if (store.swipeOutbox) {
        store.swipeOutbox.forEach((intent: any) => {
          csv += `"${intent.jobId}","${intent.action}","${intent.timestamp}"\n`;
        });
      }

      logger.info('Data exported as CSV', { size: csv.length });
      
      return csv;
    } catch (error) {
      logger.error('Failed to export data as CSV', error as Error);
      throw error;
    }
  }

  /**
   * Share exported data
   */
  async shareData(format: 'json' | 'csv' = 'json'): Promise<void> {
    try {
      const data = format === 'json' ? await this.exportAsJSON() : await this.exportAsCSV();
      const filename = `smart83-export-${new Date().toISOString().split('T')[0]}.${format}`;

      await Share.share({
        message: 'My Smart83 Data Export',
        title: 'Smart83 Data Export',
        url: `data:text/${format === 'json' ? 'json' : 'csv'};base64,${Buffer.from(data).toString('base64')}`,
      });

      logger.info('Data shared successfully', { format });
    } catch (error) {
      logger.error('Failed to share data', error as Error);
      throw error;
    }
  }

  /**
   * Download exported data to device
   */
  async downloadData(format: 'json' | 'csv' = 'json'): Promise<void> {
    try {
      const data = format === 'json' ? await this.exportAsJSON() : await this.exportAsCSV();
      const filename = `smart83-export-${new Date().toISOString().split('T')[0]}.${format}`;

      // TODO: Implement file download using expo-file-system
      // const fileUri = `${FileSystem.documentDirectory}${filename}`;
      // await FileSystem.writeAsStringAsync(fileUri, data);
      // logger.info('Data downloaded', { filename, fileUri });

      logger.info('Data download initiated', { filename, format });
    } catch (error) {
      logger.error('Failed to download data', error as Error);
      throw error;
    }
  }

  /**
   * Generate GDPR data export
   */
  async generateGDPRExport(): Promise<string> {
    try {
      const store = useLocalStore.getState();
      
      const gdprData = {
        exportDate: new Date().toISOString(),
        dataSubject: {
          userId: store.activeSession?.userId,
        },
        personalData: {
          swipeHistory: store.swipeOutbox,
        },
        rights: {
          accessRight: 'You have the right to access your personal data',
          rectificationRight: 'You have the right to correct your personal data',
          erasureRight: 'You have the right to request erasure of your data',
          dataPortabilityRight: 'You have the right to receive your data in a portable format',
          objectionRight: 'You have the right to object to processing',
        },
      };

      const jsonString = JSON.stringify(gdprData, null, 2);
      logger.info('GDPR export generated', { size: jsonString.length });
      
      return jsonString;
    } catch (error) {
      logger.error('Failed to generate GDPR export', error as Error);
      throw error;
    }
  }

  /**
   * Delete all user data (GDPR right to erasure)
   */
  async deleteAllData(): Promise<void> {
    try {
      const store = useLocalStore.getState();
      
      // Clear all user data
      store.clearSession();
      store.clearSyncedIntents();

      logger.warn('All user data deleted', { timestamp: new Date().toISOString() });
    } catch (error) {
      logger.error('Failed to delete user data', error as Error);
      throw error;
    }
  }
}

// Export singleton
export const dataExport = new DataExportService();
