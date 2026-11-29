import '@/global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { DatabaseProvider, KioskConfigProvider, useKioskConfig } from '@/db';
import { OnboardingScreen, PinLockScreen } from '@/features/onboarding';

SplashScreen.preventAutoHideAsync();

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
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <DatabaseProvider>
        <KioskConfigProvider>
          <RootGate />
        </KioskConfigProvider>
      </DatabaseProvider>
    </ThemeProvider>
  );
}
