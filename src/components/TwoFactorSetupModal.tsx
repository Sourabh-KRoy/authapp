import React from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type TwoFactorSetupModalProps = {
  visible: boolean;
  qrCodeUrl: string;
  secret: string;
  backupCodes: string[];
  otpCode: string;
  loading: boolean;
  onOtpChange: (value: string) => void;
  onConfirm: () => void;
  onClose: () => void;
};

export function TwoFactorSetupModal({
  visible,
  qrCodeUrl,
  secret,
  backupCodes,
  otpCode,
  loading,
  onOtpChange,
  onConfirm,
  onClose,
}: TwoFactorSetupModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Authenticator Setup</Text>
          <Text style={styles.subTitle}>
            Scan QR and verify with 6 digit code
          </Text>

          {qrCodeUrl ? (
            <Image source={{ uri: qrCodeUrl }} style={styles.qrImage} />
          ) : null}

          {secret ? <Text style={styles.secret}>Secret: {secret}</Text> : null}

          {backupCodes.length > 0 ? (
            <Text style={styles.backupCodes}>
              Backup codes: {backupCodes.join(', ')}
            </Text>
          ) : null}

          <TextInput
            style={styles.input}
            placeholder="Enter OTP"
            placeholderTextColor="#9ca3af"
            keyboardType="number-pad"
            maxLength={6}
            value={otpCode}
            onChangeText={onOtpChange}
          />

          <Pressable
            style={styles.primaryButton}
            onPress={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#111827" />
            ) : (
              <Text style={styles.primaryButtonText}>Confirm 2FA</Text>
            )}
          </Pressable>

          <Pressable style={styles.secondaryButton} onPress={onClose}>
            <Text style={styles.secondaryButtonText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 18,
    padding: 18,
  },
  title: {
    color: '#f9fafb',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  subTitle: {
    color: '#d1d5db',
    marginBottom: 14,
  },
  qrImage: {
    width: 220,
    height: 220,
    alignSelf: 'center',
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#ffffff',
  },
  secret: {
    color: '#fdba74',
    marginBottom: 8,
  },
  backupCodes: {
    color: '#d1d5db',
    marginBottom: 10,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#4b5563',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
    color: '#f9fafb',
    backgroundColor: '#1f2937',
    letterSpacing: 3,
  },
  primaryButton: {
    backgroundColor: '#fb923c',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#4b5563',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#e5e7eb',
    fontSize: 15,
    fontWeight: '600',
  },
});
