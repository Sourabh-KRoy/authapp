import React, { useMemo, useState } from 'react';
import { Alert, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { OtpScreen } from './src/screens/OtpScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { authService } from './src/services/authService';

type ScreenName = 'login' | 'register' | 'otp' | 'dashboard';

function App() {
  const [screen, setScreen] = useState<ScreenName>('login');
  const [currentEmail, setCurrentEmail] = useState('');
  const [token, setToken] = useState('');

  const appBody = useMemo(() => {
    if (screen === 'register') {
      return (
        <RegisterScreen
          onSubmit={async payload => {
            const response = await authService.register(
              payload.email,
              payload.password,
            );
            if (!response.success) {
              throw new Error(response.message || 'Register failed');
            }

            Alert.alert(
              'Success',
              response.message || 'Registration successful',
            );
            setScreen('login');
          }}
          onGoToLogin={() => setScreen('login')}
        />
      );
    }

    if (screen === 'otp') {
      return (
        <OtpScreen
          email={currentEmail}
          onSubmit={async payload => {
            const response = await authService.verifyTwoFactor(
              payload.email,
              payload.code,
            );
            if (!response.success) {
              throw new Error(response.message || 'OTP verification failed');
            }

            if (response.token) {
              setToken(response.token);
              setScreen('dashboard');
              return;
            }

            throw new Error('Token not received after OTP verification');
          }}
          onBackToLogin={() => setScreen('login')}
        />
      );
    }

    if (screen === 'dashboard') {
      return (
        <DashboardScreen
          email={currentEmail}
          token={token}
          onLoadProfile={async email => {
            return authService.profile(email);
          }}
          onSetupTwoFactor={async email => {
            return authService.setupTwoFactor(email);
          }}
          onConfirmTwoFactor={async (email, code, secret) => {
            return authService.confirmTwoFactor(email, code, secret);
          }}
          onDisableTwoFactor={async email => {
            return authService.disableTwoFactor(email);
          }}
          onLogout={() => {
            setToken('');
            setCurrentEmail('');
            setScreen('login');
          }}
        />
      );
    }

    return (
      <LoginScreen
        onSubmit={async payload => {
          const response = await authService.login(
            payload.email,
            payload.password,
          );
          if (!response.success) {
            throw new Error(response.message || 'Login failed');
          }

          setCurrentEmail(payload.email);

          if (response.requiresTwoFactor) {
            setScreen('otp');
            return;
          }

          if (response.token) {
            setToken(response.token);
            setScreen('dashboard');
            return;
          }

          throw new Error('Token not returned by login API');
        }}
        onGoToRegister={() => setScreen('register')}
      />
    );
  }, [screen, currentEmail, token]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.container}>{appBody}</SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = {
  container: {
    flex: 1,
  },
};

export default App;
