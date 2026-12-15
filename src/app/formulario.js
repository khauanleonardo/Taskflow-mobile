import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { Feather } from '@expo/vector-icons';
import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';
import { useHaptico, useTema } from '../tema/TemaContext';
import { PAGINA } from '../tema/cores';
import Botao from '../componentes/Botao';
import Cabecalho from '../componentes/Cabecalho';
import SeletorOpcoes from '../componentes/SeletorOpcoes';
import Superficie from '../componentes/Superficie';
import Surgir from '../componentes/Surgir';

// As três colunas do kanban, com o texto que aparece no app
const SITUACOES = [
  { valor: 'afazer', texto: 'A fazer' },
  { valor: 'andamento', texto: 'Em andamento' },
  { valor: 'concluido', texto: 'Concluída' },
];

// Sem id: cria uma tarefa. Com id (/formulario?id=7): edita
export default function Formulario() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { usuario } = useAuth();
  const { tema } = useTema();
  const vibrar = useHaptico();
  const insets = useSafeAreaInsets();
  const editando = !!id;

  // Os campos da tarefa
  const [texto, setTexto] = useState('');
  const [idPrioridade, setIdPrioridade] = useState(2);
  const [usuarioId, setUsuarioId] = useState(usuario?.id);
  const [projetoId, setProjetoId] = useState(null);
  const [coluna, setColuna] = useState('afazer');

  // As listas que vêm da API
  const [prioridades, setPrioridades] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [projetos, setProjetos] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState([]);
  const [foco, setFoco] = useState(false);

  // Busca as listas e, na edição, a própria tarefa
  useEffect(() => {
    async function carregarDados() {
      try {
        const [rPrioridades, rUsuarios, rProjetos] = await Promise.all([
          api.get('/prioridades'),
          api.get('/usuarios'),
          api.get('/projetos'),
        ]);
        setPrioridades(rPrioridades.data);
        setUsuarios(rUsuarios.data);
        setProjetos(rProjetos.data);
        setProjetoId(rProjetos.data[0]?.id);

        if (editando) {
          const resposta = await api.get(`/tarefas/${id}`);
          const tarefa = resposta.data;
          setTexto(tarefa.texto);
          setIdPrioridade(tarefa.idprioridade);
          setUsuarioId(tarefa.usuario_id);
          setProjetoId(tarefa.projeto_id);
          setColuna(tarefa.coluna);
        }
      } catch (e) {
        setErros(mensagensDeErro(e));
      } finally {
        setCarregando(false);
      }
    }
    carregarDados();
  }, [id]);

  async function salvar() {
    setErros([]);
    setSalvando(true);

    const dados = {
      texto: texto.trim(),
      coluna,
      idprioridade: idPrioridade,
      usuario_id: usuarioId,
      projeto_id: projetoId,
    };

    try {
      if (editando) {
        await api.put(`/tarefas/${id}`, dados);
      } else {
        await api.post('/tarefas', dados);
      }
      vibrar.sucesso();
      router.back();
    } catch (e) {
      vibrar.erro();
      setErros(mensagensDeErro(e));
    } finally {
      setSalvando(false);
    }
  }

  const titulo = editando ? 'Editar tarefa' : 'Nova tarefa';

  if (carregando) {
    return (
      <SafeAreaView style={styles.tela} edges={['top']}>
        <Cabecalho titulo={titulo} />
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={tema.destaque} />
        </View>
      </SafeAreaView>
    );
  }

  // Desafio 2: o Salvar fica apagado enquanto o texto estiver vazio
  const podeSalvar = texto.trim() !== '';

  // O Picker quase não aceita estilo: a caixa em volta dá a borda e a cor
  function caixaPicker(valor, onMudar, itens) {
    return (
      <Superficie raio={14} style={styles.caixaPicker}>
        <Picker
          selectedValue={valor}
          onValueChange={onMudar}
          style={{ color: tema.texto }}
          dropdownIconColor={tema.textoSuave}
          mode="dropdown"
        >
          {itens}
        </Picker>
      </Superficie>
    );
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <Cabecalho titulo={titulo} />
      <KeyboardAvoidingView behavior="padding" style={styles.tela}>
        <ScrollView
          contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Surgir>
            <Text style={[styles.rotulo, { color: tema.textoSuave }]}>Tarefa</Text>
            <TextInput
              style={[
                styles.campoTexto,
                {
                  color: tema.texto,
                  backgroundColor: tema.superficie,
                  borderColor: foco ? tema.a1 : tema.borda,
                },
              ]}
              value={texto}
              onChangeText={setTexto}
              onFocus={() => setFoco(true)}
              onBlur={() => setFoco(false)}
              placeholder="Descreva a tarefa"
              placeholderTextColor={tema.textoMudo}
              selectionColor={tema.destaque}
              cursorColor={tema.destaque}
              keyboardAppearance={tema.modoEscuro ? 'dark' : 'light'}
              multiline
            />
            {/* Desafio 1: quantos caracteres já foram digitados */}
            <Text style={[styles.contador, { color: tema.textoMudo }]}>{texto.length} caractere(s)</Text>
          </Surgir>

          <Surgir atraso={60}>
            <Text style={[styles.rotulo, { color: tema.textoSuave }]}>Responsável</Text>
            {caixaPicker(
              usuarioId,
              setUsuarioId,
              usuarios.map((u) => <Picker.Item key={u.id} label={u.nome} value={u.id} />)
            )}

            <Text style={[styles.rotulo, { color: tema.textoSuave }]}>Projeto</Text>
            {caixaPicker(
              projetoId,
              setProjetoId,
              projetos.map((p) => <Picker.Item key={p.id} label={p.nome} value={p.id} />)
            )}
          </Surgir>

          <Surgir atraso={120}>
            {/* Na nossa API o nome bonito está em "nome" (Baixa, Média...); "descricao" é Baixo, Médio... */}
            <SeletorOpcoes
              rotulo="Prioridade"
              opcoes={prioridades.map((p) => ({ valor: p.id, texto: p.nome, cor: p.cor }))}
              valor={idPrioridade}
              onMudar={setIdPrioridade}
            />

            <SeletorOpcoes rotulo="Situação" opcoes={SITUACOES} valor={coluna} onMudar={setColuna} />
          </Surgir>

          {erros.length > 0 && (
            <View style={[styles.caixaErros, { backgroundColor: tema.erroFundo, borderColor: tema.erroBorda }]}>
              <Feather name="alert-circle" size={16} color={tema.erro} style={styles.iconeErro} />
              <View style={styles.listaErros}>
                {erros.map((mensagem, i) => (
                  <Text key={i} style={[styles.erro, { color: tema.erro }]}>
                    • {mensagem}
                  </Text>
                ))}
              </View>
            </View>
          )}

          <View style={!podeSalvar && styles.apagado} pointerEvents={podeSalvar ? 'auto' : 'none'}>
            <Botao titulo="Salvar" icone="check" onPress={salvar} carregando={salvando} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  conteudo: { paddingHorizontal: PAGINA, paddingTop: 8 },
  rotulo: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 },
  campoTexto: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    minHeight: 96,
    textAlignVertical: 'top',
  },
  contador: { fontSize: 12, textAlign: 'right', marginTop: 6, marginBottom: 14 },
  caixaPicker: { marginBottom: 20, overflow: 'hidden' },
  caixaErros: { flexDirection: 'row', gap: 8, borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 16 },
  iconeErro: { marginTop: 2 },
  listaErros: { flex: 1, gap: 4 },
  erro: { fontSize: 14 },
  apagado: { opacity: 0.5 },
});