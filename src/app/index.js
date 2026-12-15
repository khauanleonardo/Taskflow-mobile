import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';
import { useHaptico, useTema } from '../tema/TemaContext';
import usePerfil from '../tema/usePerfil';
import { PAGINA } from '../tema/cores';
import Avatar from '../componentes/Avatar';
import Botao from '../componentes/Botao';
import CartaoTarefa from '../componentes/CartaoTarefa';
import ContadorAnimado from '../componentes/ContadorAnimado';
import Esqueleto from '../componentes/Esqueleto';
import MenuPerfil from '../componentes/MenuPerfil';
import Pressionavel from '../componentes/Pressionavel';
import Segmentado from '../componentes/Segmentado';
import Superficie from '../componentes/Superficie';
import Surgir from '../componentes/Surgir';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

export default function Tarefas() {
  const router = useRouter();
  const { logout } = useAuth();
  const { tema } = useTema();
  const vibrar = useHaptico();
  const insets = useSafeAreaInsets();
  const { primeiroNome } = usePerfil();

  const [tarefas, setTarefas] = useState(null);
  const [erro, setErro] = useState('');
  const [atualizando, setAtualizando] = useState(false);
  const [filtro, setFiltro] = useState('todas');
  const [busca, setBusca] = useState('');
  const [menu, setMenu] = useState(false);
  const progresso = useRef(new Animated.Value(0)).current;

  // Busca as tarefas: ao abrir, ao puxar e no "Tentar de novo" (Dia 5)
  const carregar = useCallback(async () => {
    try {
      setErro('');
      const resposta = await api.get('/tarefas');
      setTarefas(Array.isArray(resposta.data) ? resposta.data : []);
    } catch (e) {
      setErro(mensagensDeErro(e).join('\n'));
    } finally {
      setAtualizando(false);
    }
  }, []);

  // Busca ao abrir a tela e sempre que ela volta a ter o foco
  // (por exemplo, ao voltar do formulário ou do detalhe) (Dia 6)
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  // Puxar a lista para baixo
  async function atualizar() {
    setAtualizando(true);
    await carregar();
    vibrar.selecao();
  }

  // Botão da tela de erro: volta para o "carregando" e busca de novo
  function tentarDeNovo() {
    setErro('');
    setTarefas(null);
    carregar();
  }

  // A situação agora vem da API: concluída é a coluna "concluido"
  const estaFeita = (t) => t.coluna === 'concluido';
  const lista = tarefas ?? [];
  const total = lista.length;
  const concluidas = lista.filter(estaFeita).length;
  const pendentes = total - concluidas;
  const percentual = total ? Math.round((concluidas / total) * 100) : 0;

  useEffect(() => {
    Animated.timing(progresso, {
      toValue: percentual / 100,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [percentual]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return lista.filter((t) => {
      const feita = estaFeita(t);
      if (filtro === 'pendentes' && feita) return false;
      if (filtro === 'concluidas' && !feita) return false;
      return termo === '' || String(t.texto).toLowerCase().includes(termo);
    });
  }, [tarefas, filtro, busca]);

  function animarLista() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }

  // Marcar/desmarcar salva na API. O cartão muda na hora e volta se der erro
  async function alternarTarefa(tarefa) {
    const feita = estaFeita(tarefa);
    const novaColuna = feita ? 'afazer' : 'concluido';
    if (feita) vibrar.selecao();
    else vibrar.sucesso();
    animarLista();
    setTarefas((atual) =>
      atual.map((t) =>
        t.id === tarefa.id
          ? { ...t, coluna: novaColuna, concluida_em: feita ? null : new Date().toISOString() }
          : t
      )
    );
    try {
      const resposta = await api.put(`/tarefas/${tarefa.id}`, { coluna: novaColuna });
      setTarefas((atual) => atual.map((t) => (t.id === tarefa.id ? resposta.data : t)));
    } catch (e) {
      vibrar.erro();
      setTarefas((atual) => atual.map((t) => (t.id === tarefa.id ? tarefa : t)));
      Alert.alert('Não deu para salvar', mensagensDeErro(e).join('\n'));
    }
  }

  function trocarFiltro(novo) {
    animarLista();
    setFiltro(novo);
  }

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja mesmo sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  }

  const filtrando = busca !== '' || filtro !== 'todas';

  const cabecalho = (
    <View>
      <View style={styles.topo}>
        <Pressionavel onPress={() => setMenu(true)} accessibilityRole="button" accessibilityLabel="Abrir menu do perfil">
          <Avatar tamanho={44} />
        </Pressionavel>
      </View>

      <Surgir>
        <Text style={[styles.saudacao, { color: tema.textoSuave }]}>{saudacao()},</Text>
        <Text style={[styles.nome, { color: tema.texto }]} numberOfLines={1}>
          {primeiroNome}
        </Text>
        {tarefas !== null && erro === '' && (
          <Text style={[styles.resumo, { color: tema.textoSuave }]}>
            Você tem {total} tarefa(s), {pendentes} pendente(s).
          </Text>
        )}
      </Surgir>

      <Surgir atraso={100} style={styles.bloco}>
        <Superficie raio={24} gradiente={[tema.a1, tema.a2]} style={styles.progresso}>
          <View style={styles.brilho1} />
          <View style={styles.brilho2} />
          <Text style={styles.progressoRotulo}>Seu progresso</Text>
          <ContadorAnimado valor={percentual} sufixo="%" style={styles.progressoNumero} />
          <View style={styles.trilha}>
            <Animated.View
              style={[
                styles.preenchimento,
                { width: progresso.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
              ]}
            />
          </View>
          <Text style={styles.progressoLegenda}>
            {concluidas} de {total} tarefa(s) concluída(s)
          </Text>
        </Superficie>
      </Surgir>

      <Surgir atraso={180} style={styles.bloco}>
        <Superficie raio={16} style={styles.busca}>
          <Feather name="search" size={18} color={tema.textoMudo} />
          <TextInput
            style={[styles.buscaInput, { color: tema.texto, backgroundColor: 'transparent' }]}
            placeholder="Buscar tarefa"
            placeholderTextColor={tema.textoMudo}
            value={busca}
            onChangeText={(texto) => {
              animarLista();
              setBusca(texto);
            }}
            returnKeyType="search"
            selectionColor={tema.destaque}
            cursorColor={tema.destaque}
            keyboardAppearance={tema.modoEscuro ? 'dark' : 'light'}
            underlineColorAndroid="transparent"
          />
          {busca !== '' && (
            <Pressable onPress={() => setBusca('')} hitSlop={10} accessibilityLabel="Limpar busca">
              <Feather name="x-circle" size={18} color={tema.textoSuave} />
            </Pressable>
          )}
        </Superficie>
      </Surgir>

      <Surgir atraso={240} style={styles.blocoAbas}>
        <Segmentado
          valor={filtro}
          onChange={trocarFiltro}
          opcoes={[
            { valor: 'todas', rotulo: 'Todas', extra: total },
            { valor: 'pendentes', rotulo: 'Pendentes', extra: pendentes },
            { valor: 'concluidas', rotulo: 'Feitas', extra: concluidas },
          ]}
        />
      </Surgir>
    </View>
  );

  let vazio;
  if (erro !== '') {
    vazio = (
      <Surgir style={styles.estado}>
        <Feather name="wifi-off" size={36} color={tema.erro} />
        <Text style={[styles.estadoTitulo, { color: tema.texto }]}>Não deu para carregar</Text>
        <Text style={[styles.estadoTexto, { color: tema.textoSuave }]}>{erro}</Text>
        <Botao titulo="Tentar de novo" icone="refresh-cw" onPress={tentarDeNovo} style={styles.estadoBotao} />
      </Surgir>
    );
  } else if (tarefas === null) {
    vazio = (
      <View>
        {[0, 1, 2, 3].map((n) => (
          <Superficie key={n} raio={18} style={styles.esqueletoCartao}>
            <Esqueleto largura={26} altura={26} raio={13} />
            <View style={styles.esqueletoTextos}>
              <Esqueleto largura="70%" altura={14} />
              <Esqueleto largura="40%" altura={11} />
            </View>
          </Superficie>
        ))}
      </View>
    );
  } else {
    vazio = (
      <Surgir style={styles.estado}>
        <Feather name={filtrando ? 'search' : 'inbox'} size={36} color={tema.destaque} />
        <Text style={[styles.estadoTitulo, { color: tema.texto }]}>
          {filtrando ? 'Nada por aqui' : 'Nenhuma tarefa ainda'}
        </Text>
        <Text style={[styles.estadoTexto, { color: tema.textoSuave }]}>
          {filtrando ? 'Tente outro filtro ou outra busca.' : 'Toque no + para criar a primeira, ou puxe para atualizar.'}
        </Text>
      </Surgir>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <FlatList
        data={erro !== '' ? [] : visiveis}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item, index }) => (
          <CartaoTarefa
            tarefa={item}
            feita={estaFeita(item)}
            indice={index}
            onAbrir={() => router.push(`/tarefa/${item.id}`)}
            onAlternar={() => alternarTarefa(item)}
          />
        )}
        ListHeaderComponent={cabecalho}
        ListEmptyComponent={vazio}
        contentContainerStyle={{ paddingHorizontal: PAGINA, paddingBottom: insets.bottom + 110 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={atualizar}
            tintColor={tema.destaque}
            colors={[tema.destaque]}
            progressBackgroundColor={tema.superficie}
          />
        }
      />

      {/* Desafio 3: botão flutuante redondo para criar tarefa */}
      <Pressionavel
        onPress={() => router.push('/formulario')}
        accessibilityRole="button"
        accessibilityLabel="Nova tarefa"
        style={[styles.botaoFlutuante, { bottom: insets.bottom + 24, shadowColor: tema.a1 }]}
      >
        <LinearGradient
          colors={[tema.a1, tema.a2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.botaoFlutuanteFundo}
        >
          <Feather name="plus" size={28} color="#FFFFFF" />
        </LinearGradient>
      </Pressionavel>

      <MenuPerfil
        visivel={menu}
        onFechar={() => setMenu(false)}
        onPerfil={() => {
          setMenu(false);
          router.push('/perfil');
        }}
        onSair={() => {
          setMenu(false);
          setTimeout(confirmarSaida, 300);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topo: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  saudacao: { fontSize: 16 },
  nome: { fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  resumo: { fontSize: 14, marginTop: 4 },
  bloco: { marginTop: 20 },
  blocoAbas: { marginTop: 14, marginBottom: 18 },
  progresso: { padding: 22 },
  brilho1: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  brilho2: {
    position: 'absolute',
    bottom: -60,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  progressoRotulo: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '600' },
  progressoNumero: { color: '#FFFFFF', fontSize: 52, fontWeight: '800', letterSpacing: -2, marginTop: 2 },
  trilha: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginTop: 12,
    overflow: 'hidden',
  },
  preenchimento: { height: 8, borderRadius: 4, backgroundColor: '#FFFFFF' },
  progressoLegenda: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 10 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, paddingHorizontal: 16 },
  buscaInput: { flex: 1, fontSize: 16, paddingVertical: 0, height: 48 },
  esqueletoCartao: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 12 },
  esqueletoTextos: { flex: 1, gap: 8 },
  estado: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 16, gap: 8 },
  estadoTitulo: { fontSize: 18, fontWeight: '700', marginTop: 8 },
  estadoTexto: { fontSize: 14, textAlign: 'center' },
  estadoBotao: { alignSelf: 'stretch', marginTop: 16 },
  botaoFlutuante: {
    position: 'absolute',
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  botaoFlutuanteFundo: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
});