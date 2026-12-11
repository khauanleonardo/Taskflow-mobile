import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { mensagensDeErro } from '../../api';

export default function DetalheTarefa() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [tarefa, setTarefa] = useState(null);
  const [erro, setErro] = useState('');

  // Busca a tarefa pelo id que veio no endereço
  useEffect(() => {
    async function carregarTarefa() {
      try {
        const resposta = await api.get(`/tarefas/${id}`);
        setTarefa(resposta.data);
      } catch (e) {
        setErro(mensagensDeErro(e).join('\n'));
      }
    }
    carregarTarefa();
  }, [id]);

  return (
    <SafeAreaView style={styles.tela} edges={['bottom']}>
      <View style={styles.conteudo}>
        {tarefa === null && erro === '' && (
          <ActivityIndicator size="large" color="#A78BFA" />
        )}

        {erro !== '' && <Text style={styles.erro}>{erro}</Text>}

        {tarefa !== null && (
          <View style={styles.card}>
            <Text style={styles.titulo}>{tarefa.texto}</Text>

            <Text style={styles.rotulo}>Prioridade</Text>
            <Text style={[styles.valor, { color: tarefa.prioridade_cor }]}>
              ● {tarefa.prioridade}
            </Text>

            {/* Na nossa API os campos se chamam projeto_nome e usuario_nome */}
            <Text style={styles.rotulo}>Projeto</Text>
            <Text style={styles.valor}>{tarefa.projeto_nome}</Text>

            <Text style={styles.rotulo}>Responsável</Text>
            <Text style={styles.valor}>{tarefa.usuario_nome}</Text>

            <Text style={styles.rotulo}>Situação</Text>
            <Text style={styles.valor}>
              {tarefa.concluida_em ? 'Concluída' : 'Pendente'}
            </Text>
          </View>
        )}

        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          style={styles.botaoVoltar}
        >
          <Text style={styles.textoVoltar}>Voltar para a lista</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#07070C',
  },
  conteudo: {
    flex: 1,
    padding: 16,
  },
  erro: {
    color: '#F87171',
  },
  card: {
    backgroundColor: '#111118',
    borderWidth: 1,
    borderColor: '#24242F',
    borderRadius: 14,
    padding: 16,
  },
  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  rotulo: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8A8A9A',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 14,
  },
  valor: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  botaoVoltar: {
    alignSelf: 'center',
    padding: 12,
    marginTop: 16,
  },
  textoVoltar: {
    color: '#A78BFA',
    fontSize: 16,
    fontWeight: 'bold',
  },
});