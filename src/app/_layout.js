import { Link, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../contextos/AuthContext';

// Define as telas que existem, conforme o login
function Rotas() {
  const { logado, carregando } = useAuth();

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator size="large" color="#A78BFA" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#07070C' },
        headerTintColor: '#A78BFA',
        headerTitleStyle: { fontWeight: 'bold', color: '#FFFFFF' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#07070C' },
      }}
    >
      <Stack.Protected guard={logado}>
        <Stack.Screen
          name="index"
          options={{
            title: 'Minhas tarefas',
            headerRight: () => (
              <Link href="/perfil" style={styles.linkPerfil}>
                Perfil
              </Link>
            ),
          }}
        />
        <Stack.Screen name="tarefa/[id]" options={{ title: 'Tarefa' }} />
        <Stack.Screen name="perfil" options={{ title: 'Perfil' }} />
      </Stack.Protected>

      <Stack.Protected guard={!logado}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Rotas />
        <StatusBar style="light" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#07070C',
  },
  linkPerfil: {
    color: '#A78BFA',
    fontSize: 16,
    fontWeight: 'bold',
  },
});