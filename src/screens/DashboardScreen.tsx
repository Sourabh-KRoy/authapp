import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.text}>Hi {profileEmail}</Text>
      <Text style={styles.text}>Email: {profileEmail}</Text>
      <Text style={styles.text}>
        2FA: {twoFactorEnabled ? 'Enabled' : 'Disabled'}
      </Text>
      <Text style={styles.token}>Token: {shortToken}</Text>

      {!twoFactorEnabled ? (
        <Pressable
          style={styles.primaryButton}
          onPress={handleSetupTwoFactor}
          disabled={loadingAction.length > 0}
        >
          {loadingAction === 'setup' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Enable 2FA</Text>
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
            <Text style={styles.primaryButtonText}>Disable 2FA</Text>
          )}
        </Pressable>
      )}

      {message ? <Text style={styles.success}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.logoutButton} onPress={onLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </Pressable>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Setup Authenticator</Text>
            <Text style={styles.qrLabel}>Scan this QR in your Auth app</Text>
            {qrCodeUrl ? (
              <Image source={{ uri: qrCodeUrl }} style={styles.qrImage} />
            ) : null}

            {setupSecret ? (
              <Text style={styles.secretText}>Secret: {setupSecret}</Text>
            ) : null}

            <TextInput
              style={styles.input}
              placeholder="Enter 6 digit OTP"
              keyboardType="number-pad"
              maxLength={6}
              value={otpCode}
              onChangeText={setOtpCode}
            />

            {backupCodes.length > 0 ? (
              <Text style={styles.backupText}>
                Backup codes: {backupCodes.join(', ')}
              </Text>
            ) : null}

            <Pressable
              style={styles.primaryButton}
              onPress={handleConfirmTwoFactor}
              disabled={loadingAction.length > 0}
            >
              {loadingAction === 'confirm' ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>Confirm 2FA</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.secondaryButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8fafc',
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    color: '#0f172a',
  },
  text: {
    color: '#334155',
    marginBottom: 6,
  },
  token: {
    color: '#475569',
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  warningButton: {
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryButton: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '600',
  },
  success: {
    color: '#166534',
    marginBottom: 6,
  },
  error: {
    color: '#b91c1c',
    marginBottom: 6,
  },
  qrWrapper: {
    marginTop: 10,
    alignItems: 'center',
  },
  qrLabel: {
    color: '#1e293b',
    marginBottom: 10,
    fontWeight: '500',
  },
  qrImage: {
    width: 220,
    height: 220,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  qrUrl: {
    color: '#2563eb',
    textAlign: 'center',
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: '#94a3b8',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutButtonText: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
    letterSpacing: 3,
  },
  secretText: {
    color: '#334155',
    marginTop: 8,
  },
  backupText: {
    color: '#475569',
    marginBottom: 10,
  },
});
