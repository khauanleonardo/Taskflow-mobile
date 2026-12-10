import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';

export default function Tarefas() {
  const { usuario, logout } = useAuth();
  const [total, setTotal] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function contarTarefas() {
      try {
        const resposta = await api.get('/tarefas');
        setTotal(resposta.data.length);
      } catch (e) {
        setErro(mensagensDeErro(e).join('\n'));
      }
    }
    contarTarefas();
  }, []);

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja mesmo sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  }

  const primeiroNome = usuario?.nome?.split(' ')[0];

  return (
    <View style={styles.tela}>
      <LinearGradient
        colors={['rgba(124,58,237,0.35)', 'rgba(124,58,237,0.08)', 'transparent']}
        style={styles.brilho}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.flex}>
        <View style={styles.conteudo}>
          <Text style={styles.rotulo}>MINHAS TAREFAS</Text>
          <Text style={styles.titulo}>
            Olá, <Text style={styles.destaque}>{primeiroNome}!</Text>
          </Text>

          <View style={styles.cartao}>
            {total === null && erro === '' && (
              <View style={styles.linha}>
                <ActivityIndicator color="#A78BFA" />
                <Text style={styles.texto}>Carregando...</Text>
              </View>
            )}
            {total !== null && (
              <>
                <Text style={styles.numero}>{total}</Text>
                <Text style={styles.texto}>tarefa(s) na API</Text>
              </>
            )}
            {erro !== '' && <Text style={styles.erro}>{erro}</Text>}
          </View>

          <View style={styles.selo}>
            <View style={styles.ponto} />
            <Text style={styles.textoSelo}>Token guardado no aparelho</Text>
          </View>

          <Pressable
            onPress={confirmarSaida}
            accessibilityRole="button"
            style={({ pressed }) => [styles.botao, pressed && styles.botaoPressionado]}
          >
            <Text style={styles.textoBotao}>Sair</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tela: { flex: 1, backgroundColor: '#07070C' },
  brilho: { position: 'absolute', top: 0, left: 0, right: 0, height: 380 },
  conteudo: { flex: 1, justifyContent: 'center', padding: 24 },
  rotulo: { color: '#8A8A9A', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  titulo: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 8,
    marginBottom: 28,
  },
  destaque: { color: '#A78BFA' },
  cartao: {
    backgroundColor: '#111118',
    borderWidth: 1,
    borderColor: '#24242F',
    borderRadius: 18,
    padding: 24,
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  numero: { color: '#FFFFFF', fontSize: 56, fontWeight: '800', letterSpacing: -2 },
  texto: { color: '#8A8A9A', fontSize: 16 },
  erro: { color: '#F87171', fontSize: 15 },
  selo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  ponto: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34D399' },
  textoSelo: { color: '#8A8A9A', fontSize: 13 },
  botao: {
    marginTop: 36,
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#7F1D1D',
    backgroundColor: 'rgba(185,28,28,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoPressionado: { backgroundColor: 'rgba(185,28,28,0.3)' },
  textoBotao: { color: '#F87171', fontSize: 16, fontWeight: '700' },
});