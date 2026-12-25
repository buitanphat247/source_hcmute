import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SystemBars } from 'react-native-edge-to-edge';
import { Provider } from 'react-redux';
import './src/utils/i18n';
import { ReduxStore } from './src/store';
import { RootNavigator } from './src/navigation';
import { useAppStartup, useOnForegroundMessage } from './src/hooks';
import {
  CustomToast,
  ErrorBoundary,
  ForceUpdateWrapper,
  SideSafeArea,
} from './src/components';

/**
 * Reconstructed from Metro Module 491 (Hermes_Source/output.js lines 205057-205254)
 */
function AppRuntimeServices(): React.ReactElement | null {
  useOnForegroundMessage();
  return null;
}

export default function App(): React.ReactElement {
  useAppStartup();

  return (
    <>
      <SystemBars style="dark" />
      <GestureHandlerRootView style={styles.container}>
        <ErrorBoundary>
          <Provider store={ReduxStore}>
            <SafeAreaProvider>
              <SideSafeArea>
                <ForceUpdateWrapper>
                  <AppRuntimeServices />
                  <RootNavigator />
                </ForceUpdateWrapper>
              </SideSafeArea>
            </SafeAreaProvider>
            <CustomToast />
          </Provider>
        </ErrorBoundary>
      </GestureHandlerRootView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

