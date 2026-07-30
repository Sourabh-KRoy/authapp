import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type RegisterScreenProps = {
  onSubmit: (payload: { email: string; password: string }) => Promise<void>;
  onGoToLogin: () => void;
};

export function RegisterScreen({ onSubmit, onGoToLogin }: RegisterScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onSubmit({ email: email.trim(), password });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Register failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.brandBlock}>
        <Text style={styles.brandAccent}>AUTHENTICATOR</Text>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subTitle}>
          Get started with secure authentication
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="name@example.com"
          placeholderTextColor="#9ca3af"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Create password"
          placeholderTextColor="#9ca3af"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={styles.primaryButton}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#111827" />
          ) : (
            <Text style={styles.primaryButtonText}>Register</Text>
          )}
        </Pressable>

        <Pressable style={styles.linkButton} onPress={onGoToLogin}>
          <Text style={styles.link}>Already have an account? Login</Text>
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
  subTitle: {
    marginTop: 6,
    color: '#9ca3af',
  },
  card: {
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
    marginBottom: 14,
    backgroundColor: '#1f2937',
    color: '#f9fafb',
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
