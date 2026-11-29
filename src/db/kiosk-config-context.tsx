import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  getKioskConfig,
  saveKioskConfig,
  verifyKioskPin,
  type GuardarKioskConfigInput,
  type KioskConfig,
} from './kiosk-config';

interface KioskConfigContextValue {
  config: KioskConfig | null;
  isLoading: boolean;
  isUnlocked: boolean;
  error: Error | null;
  saveConfig: (input: GuardarKioskConfigInput) => Promise<KioskConfig>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  lockApp: () => void;
  reloadConfig: () => Promise<void>;
}

const KioskConfigContext = createContext<KioskConfigContextValue | null>(null);

export function KioskConfigProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [config, setConfig] = useState<KioskConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const reloadConfig = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const loaded = await getKioskConfig(db);
      setConfig(loaded);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('No se pudo cargar la configuración.'));
    } finally {
      setIsLoading(false);
    }
  }, [db]);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const loaded = await getKioskConfig(db);
        if (active) {
          setConfig(loaded);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err : new Error('No se pudo cargar la configuración.'));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadInitial();

    return () => {
      active = false;
    };
  }, [db]);

  const saveConfig = useCallback(
    async (input: GuardarKioskConfigInput) => {
      const saved = await saveKioskConfig(db, input);
      setConfig(saved);
      setIsUnlocked(true);
      setError(null);
      return saved;
    },
    [db]
  );

  const unlockWithPin = useCallback(
    async (pin: string) => {
      const valido = await verifyKioskPin(db, pin);
      if (valido) {
        setIsUnlocked(true);
      }
      return valido;
    },
    [db]
  );

  const lockApp = useCallback(() => {
    setIsUnlocked(false);
  }, []);

  const value = useMemo<KioskConfigContextValue>(
    () => ({
      config,
      isLoading,
      isUnlocked,
      error,
      saveConfig,
      unlockWithPin,
      lockApp,
      reloadConfig,
    }),
    [config, isLoading, isUnlocked, error, saveConfig, unlockWithPin, lockApp, reloadConfig]
  );

  return <KioskConfigContext.Provider value={value}>{children}</KioskConfigContext.Provider>;
}

export function useKioskConfig(): KioskConfigContextValue {
  const ctx = useContext(KioskConfigContext);
  if (!ctx) {
    throw new Error('useKioskConfig debe usarse dentro de <KioskConfigProvider>');
  }
  return ctx;
}
