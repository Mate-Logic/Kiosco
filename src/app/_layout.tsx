import '@/global.css';

import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { Paleta } from '@/constants/theme';
import { DatabaseProvider, KioskConfigProvider, useKioskConfig } from '@/db';
import { OnboardingScreen, PinLockScreen } from '@/features/onboarding';

SplashScreen.preventAutoHideAsync();

/** Kiosco usa solo tema claro: la navegación hereda la misma paleta. */
const temaKiosco = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Paleta.primario,
    background: Paleta.fondo,
    card: Paleta.superficie,
    text: Paleta.tinta,
    border: Paleta.linea,
  },
};

function RootGate() {
  const { config, isLoading, isUnlocked } = useKioskConfig();

  if (isLoading) {
    return null;
  }

  let content = <AppTabs />;
  if (!config) {
    content = <OnboardingScreen />;
  } else if (!isUnlocked) {
    content = <PinLockScreen />;
  }

  return (
    <>
      <AnimatedSplashOverlay />
      {content}
    </>
  );
}

export default function TabLayout() {
  return (
    <ThemeProvider value={temaKiosco}>
      <StatusBar style="dark" />
      <DatabaseProvider>
        <KioskConfigProvider>
          <RootGate />
        </KioskConfigProvider>
      </DatabaseProvider>
    </ThemeProvider>
  );
}
