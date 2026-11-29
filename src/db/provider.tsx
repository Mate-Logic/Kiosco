import { SQLiteProvider } from 'expo-sqlite';
import type { PropsWithChildren } from 'react';

import { DATABASE_NAME } from './constants';
import { initializeDatabase } from './migrations';

export function DatabaseProvider({ children }: PropsWithChildren) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      {children}
    </SQLiteProvider>
  );
}
