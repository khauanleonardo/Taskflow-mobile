import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { mensagensDeErro } from '../api';

// Lista simples: no Dia 5 ela vira FlatList com cards
export default function Tarefas() {
  const router = useRouter();
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarTarefas() {
      try {
        const resposta = await api.get('/tarefas');
        setTarefas(resposta.data);
      } catch (e) {
        setErro(mensagensDeErro(e).join('\n'));
      } finally {
        setCarregando(false);
      }
    }
    carregarTarefas();
  }, []);

  return (
    <SafeAreaView style={styles.tela} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        {carregando && <ActivityIndicator size="large" color="#A78BFA" />}

        {erro !== '' && <Text style={styles.erro}>{erro}</Text>}

        {!carregando && erro === '' && (
          <Text style={styles.resumo}>Você tem {tarefas.length} tarefa(s).</Text>
        )}

        {tarefas.map((tarefa) => (
          <Pressable
            key={tarefa.id}
            onPress={() => router.push(`/tarefa/${tarefa.id}`)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.item, pressed && styles.itemPressionado]}
          >
            <View style={[styles.bolinha, { backgroundColor: tarefa.prioridade_cor || '#8A8A9A' }]} />
            <Text style={styles.textoItem} numberOfLines={1}>
              {tarefa.texto}
            </Text>
            <Text style={styles.seta}>›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#07070C',
  },
  conteudo: {
    padding: 16,
    gap: 8,
  },
  resumo: {
    fontSize: 15,
    color: '#8A8A9A',
    marginBottom: 8,
  },
  erro: {
    color: '#F87171',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111118',
    borderWidth: 1,
    borderColor: '#24242F',
    borderRadius: 14,
    padding: 16,
  },
  itemPressionado: {
    backgroundColor: '#1A1530',
    borderColor: '#8B5CF6',
  },
  bolinha: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  textoItem: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  seta: {
    fontSize: 22,
    color: '#5B5B6B',
    marginLeft: 8,
  },
});