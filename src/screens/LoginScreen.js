import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { colors, fonts, radii, shadows } from '../theme';

export default function LoginScreen() {
  const { login, authLoading } = useAuth();
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Validação', 'Preencha usuário e senha.');
      return;
    }

    try {
      await login(username.trim(), password);
    } catch (err) {
      Alert.alert('Falha no login', err.message);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.bgShapeTop} />
        <View style={styles.bgShapeBottom} />

        <View style={styles.hero}>
          <Text style={styles.title}>MiniStock</Text>
          <Text style={styles.subtitle}>Seu estoque no bolso, sem complicação</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Entrar na conta</Text>

          <Text style={styles.label}>Usuário</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="Digite seu usuário"
            placeholderTextColor="#7b8ba1"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Digite sua senha"
            placeholderTextColor="#7b8ba1"
            secureTextEntry
          />

          <Pressable style={styles.button} onPress={handleLogin} disabled={authLoading}>
            {authLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Acessar MiniStock</Text>
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  bgShapeTop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: '#d8eef3',
    top: -80,
    right: -60,
  },
  bgShapeBottom: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: '#ffe9ba',
    bottom: -40,
    left: -30,
  },
  hero: {
    marginBottom: 18,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 42,
    color: colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: colors.textSoft,
  },
  card: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },
  label: {
    marginTop: 8,
    marginBottom: 5,
    fontSize: 13,
    color: colors.textSoft,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: '#fbfdff',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  button: {
    marginTop: 16,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    ...shadows.floating,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
