import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../contextos/AuthContext';
import { TarefasLocalProvider } from '../contextos/TarefasLocal';
import { TemaProvider, useTema } from '../tema/TemaContext';
import Fundo from '../componentes/Fundo';

// Define as telas que existem, conforme o login. O fundo animado fica atrás de todas.
function Raiz() {
  const { tema, pronto } = useTema();
  const { logado, carregando } = useAuth();

  if (!pronto || carregando) {
    return (
      <View style={[styles.carregando, { backgroundColor: tema.fundo }]}>
        <ActivityIndicator size="large" color={tema.destaque} />
      </View>
    );
  }

  return (
    <View style={[styles.raiz, { backgroundColor: tema.fundo }]}>
      <Fundo />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Protected guard={logado}>
          <Stack.Screen name="index" />
          <Stack.Screen name="tarefa/[id]" />
          <Stack.Screen name="perfil" />
        </Stack.Protected>

        <Stack.Protected guard={!logado}>
          <Stack.Screen name="login" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
      <StatusBar style={tema.modoEscuro ? 'light' : 'dark'} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TemaProvider>
        <AuthProvider>
          <TarefasLocalProvider>
            <Raiz />
          </TarefasLocalProvider>
        </AuthProvider>
      </TemaProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  carregando: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});