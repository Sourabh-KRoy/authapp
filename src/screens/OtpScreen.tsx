import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type OtpScreenProps = {
  email: string;
  onSubmit: (payload: { email: string; code: string }) => Promise<void>;
  onBackToLogin: () => void;
};

export function OtpScreen({ email, onSubmit, onBackToLogin }: OtpScreenProps) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setError('Enter a valid 6 digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onSubmit({ email, code });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.brandBlock}>
        <Text style={styles.brandAccent}>AUTHENTICATOR</Text>
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.subtitle}>Enter the 6 digit code for {email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>One-Time Password</Text>
        <TextInput
          style={styles.input}
          placeholder="123456"
          placeholderTextColor="#9ca3af"
          keyboardType="number-pad"
          maxLength={6}
          value={otp}
          onChangeText={setOtp}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={styles.primaryButton}
          onPress={handleVerify}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#111827" />
          ) : (
            <Text style={styles.primaryButtonText}>Verify OTP</Text>
          )}
        </Pressable>

        <Pressable style={styles.linkButton} onPress={onBackToLogin}>
          <Text style={styles.link}>Back to Login</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#0b1220',
  },
  brandBlock: {
    marginBottom: 18,
  },
  brandAccent: {
    color: '#fb923c',
    letterSpacing: 1.5,
    fontWeight: '700',
    fontSize: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 4,
    color: '#f9fafb',
  },
  subtitle: {
    marginTop: 6,
    color: '#9ca3af',
  },
  card: {
    marginTop: 16,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 18,
    padding: 16,
  },
  label: {
    color: '#d1d5db',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#4b5563',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
    backgroundColor: '#1f2937',
    color: '#f9fafb',
    letterSpacing: 4,
    fontSize: 18,
    textAlign: 'center',
  },
  error: {
    color: '#fecaca',
    backgroundColor: '#3a1212',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#fb923c',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
  linkButton: {
    marginTop: 14,
    alignItems: 'center',
  },
  link: {
    color: '#fdba74',
    textAlign: 'center',
    fontWeight: '600',
  },
});
