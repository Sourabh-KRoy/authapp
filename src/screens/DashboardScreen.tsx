import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { TwoFactorSetupModal } from '../components/TwoFactorSetupModal';

type DashboardScreenProps = {
  email: string;
  token: string;
  onLoadProfile: (email: string) => Promise<any>;
  onSetupTwoFactor: (email: string) => Promise<any>;
  onConfirmTwoFactor: (
    email: string,
    code: string,
    secret?: string,
  ) => Promise<any>;
  onDisableTwoFactor: (email: string) => Promise<any>;
  onLogout: () => void;
};

export function DashboardScreen({
  email,
  token,
  onLoadProfile,
  onSetupTwoFactor,
  onConfirmTwoFactor,
  onDisableTwoFactor,
  onLogout,
}: DashboardScreenProps) {
  const [loadingAction, setLoadingAction] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [profileEmail, setProfileEmail] = useState(email);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);

  const shortToken = useMemo(() => {
    if (token.length <= 20) {
      return token;
    }
    return `${token.slice(0, 12)}...${token.slice(-8)}`;
  }, [token]);

  const runAction = async (actionKey: string, runner: () => Promise<any>) => {
    setLoadingAction(actionKey);
    setError('');
    setMessage('');

    try {
      await runner();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed');
    } finally {
      setLoadingAction('');
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoadingAction('profile');
      setError('');
      try {
        const response = await onLoadProfile(email);
        setProfileEmail(response?.email || email);
        setTwoFactorEnabled(Boolean(response?.twoFactorEnabled));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load profile');
      } finally {
        setLoadingAction('');
      }
    };

    load();
  }, [email, onLoadProfile]);

  const handleSetupTwoFactor = async () => {
    await runAction('setup', async () => {
      const response = await onSetupTwoFactor(email);
      const qr = response?.qrCode || '';
      const secret = response?.secret || '';
      const codes = Array.isArray(response?.backupCodes)
        ? response.backupCodes
        : [];

      if (!qr) {
        throw new Error('QR code not returned');
      }

      setQrCodeUrl(qr);
      setSetupSecret(secret);
      setBackupCodes(codes);
      setOtpCode('');
      setModalVisible(true);
      setMessage('Scan QR and enter OTP to confirm');
    });
  };

  const handleConfirmTwoFactor = async () => {
    const code = otpCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setError('Enter valid 6 digit OTP');
      return;
    }

    await runAction('confirm', async () => {
      const response = await onConfirmTwoFactor(email, code, setupSecret);
      if (response?.success === false) {
        throw new Error(response?.message || '2FA confirm failed');
      }

      setModalVisible(false);
      setMessage(response?.message || '2FA activated successfully');
      const profile = await onLoadProfile(email);
      setProfileEmail(profile?.email || email);
      setTwoFactorEnabled(Boolean(profile?.twoFactorEnabled));
    });
  };

  const handleDisableTwoFactor = async () => {
    await runAction('disable', async () => {
      const response = await onDisableTwoFactor(email);
      if (response?.success === false) {
        throw new Error(response?.message || 'Disable 2FA failed');
      }

      setMessage(response?.message || '2FA disabled');
      const profile = await onLoadProfile(email);
      setProfileEmail(profile?.email || email);
      setTwoFactorEnabled(Boolean(profile?.twoFactorEnabled));
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <View>
          <Text style={styles.greeting}>Welcome Back</Text>
          <Text style={styles.title}>{profileEmail}</Text>
        </View>
        <Pressable style={styles.headerLogoutButton} onPress={onLogout}>
          <Text style={styles.headerLogoutText}>Logout</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Email</Text>
        <Text style={styles.infoValue}>{profileEmail}</Text>
        <Text style={styles.infoLabel}>Two Factor Status</Text>
        <Text
          style={twoFactorEnabled ? styles.enabledValue : styles.disabledValue}
        >
          {twoFactorEnabled ? 'Enabled' : 'Disabled'}
        </Text>
        {/* <Text style={styles.infoLabel}>Session Token</Text>
        <Text style={styles.token}>{shortToken}</Text> */}
      </View>

      {!twoFactorEnabled ? (
        <Pressable
          style={styles.primaryButton}
          onPress={handleSetupTwoFactor}
          disabled={loadingAction.length > 0}
        >
          {loadingAction === 'setup' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Enable 2FA Security</Text>
          )}
        </Pressable>
      ) : (
        <Pressable
          style={styles.warningButton}
          onPress={handleDisableTwoFactor}
          disabled={loadingAction.length > 0}
        >
          {loadingAction === 'disable' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Disable 2FA Security</Text>
          )}
        </Pressable>
      )}

      {message ? <Text style={styles.success}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TwoFactorSetupModal
        visible={modalVisible}
        qrCodeUrl={qrCodeUrl}
        secret={setupSecret}
        backupCodes={backupCodes}
        otpCode={otpCode}
        loading={loadingAction === 'confirm'}
        onOtpChange={setOtpCode}
        onConfirm={handleConfirmTwoFactor}
        onClose={() => setModalVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#0b1220',
    flexGrow: 1,
  },
  headerCard: {
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    color: '#fdba74',
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f9fafb',
  },
  headerLogoutButton: {
    backgroundColor: '#fb923c',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  headerLogoutText: {
    color: '#111827',
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  infoLabel: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: '#e5e7eb',
    fontSize: 16,
    fontWeight: '600',
  },
  enabledValue: {
    color: '#34d399',
    fontSize: 16,
    fontWeight: '700',
  },
  disabledValue: {
    color: '#fca5a5',
    fontSize: 16,
    fontWeight: '700',
  },
  token: {
    color: '#fdba74',
    marginTop: 2,
  },
  primaryButton: {
    backgroundColor: '#fb923c',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  warningButton: {
    backgroundColor: '#dc2626',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
  success: {
    color: '#34d399',
    marginBottom: 8,
    backgroundColor: '#052e2b',
    borderRadius: 10,
    padding: 10,
  },
  error: {
    color: '#fecaca',
    marginBottom: 8,
    backgroundColor: '#3a1212',
    borderRadius: 10,
    padding: 10,
  },
});
