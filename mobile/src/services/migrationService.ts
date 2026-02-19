/**
 * Database Migration Service
 * Handles schema versioning and data migrations for local storage.
 */

import { useLocalStore } from '../store/localStore';

export interface Migration {
  version: number;
  description: string;
  run: () => Promise<void>;
}

class MigrationService {
  private currentSchemaVersion = 1; // The target version for the current app build

  private migrations: Migration[] = [
    {
      version: 1,
      description: 'Initial schema setup',
      run: async () => {
        // Initial setup logic if needed
        console.log('Migration v1: Initial schema setup complete');
      },
    },
    {
      version: 2,
      description: 'Add metadata field to swipe intents',
      run: async () => {
        // Example migration: adding a new field to existing data
        const store = useLocalStore.getState();
        const updatedOutbox = store.swipeOutbox.map(intent => ({
          ...intent,
          metadata: intent.metadata || {},
        }));
        // In a real app, we would update the store or SQLite database here
        console.log('Migration v2: Added metadata field to swipe intents');
      },
    },
  ];

  /**
   * Run all pending migrations
   */
  async runMigrations(): Promise<void> {
    const store = useLocalStore.getState();
    const lastVersion = (store as any).schemaVersion || 0;

    console.log(`Current schema version: ${lastVersion}. Target version: ${this.currentSchemaVersion}`);

    if (lastVersion >= this.currentSchemaVersion) {
      console.log('No migrations needed.');
      return;
    }

    const pendingMigrations = this.migrations
      .filter(m => m.version > lastVersion && m.version <= this.currentSchemaVersion)
      .sort((a, b) => a.version - b.version);

    // Backup current state for potential rollback
    const stateBackup = JSON.stringify(useLocalStore.getState());

    for (const migration of pendingMigrations) {
      try {
        console.log(`Running migration v${migration.version}: ${migration.description}...`);
        
        // Run migration
        await migration.run();
        
        // Validate state after migration
        this.validateState();

        // Update the version in the store after each successful migration
        (useLocalStore.getState() as any).setSchemaVersion(migration.version);
      } catch (error) {
        console.error(`Migration v${migration.version} failed. Rolling back...`, error);
        
        // Rollback to backup
        const parsedBackup = JSON.parse(stateBackup);
        useLocalStore.setState(parsedBackup);
        
        throw new Error(`Database migration failed at version ${migration.version}. State rolled back.`);
      }
    }

    console.log('All migrations completed successfully.');
  }

  getTargetVersion(): number {
    return this.currentSchemaVersion;
  }

  /**
   * Basic state validation to ensure critical data structures are intact
   */
  private validateState(): void {
    const state = useLocalStore.getState();
    if (!Array.isArray(state.swipeOutbox)) {
      throw new Error('Validation failed: swipeOutbox is not an array');
    }
    // Add more validation rules as needed
  }
}

export const migrationService = new MigrationService();
