import { StatusBar } from 'expo-status-bar';
<<<<<<< HEAD
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from './src/telas/Login';
=======
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/contextos/AuthContext';
import Login from './src/telas/Login';
import Tarefas from './src/telas/Tarefas';

function Telas() {
  const { logado, carregando } = useAuth();

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator size="large" color="#A78BFA" />
      </View>
    );
  }

  return logado ? <Tarefas /> : <Login />;
}
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2

export default function App() {
  return (
    <SafeAreaProvider>
<<<<<<< HEAD
      <Login />
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
=======
      <AuthProvider>
        <Telas />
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
});
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
