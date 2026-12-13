import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import api, { mensagensDeErro } from '../../api';
import { useTarefasLocal } from '../../contextos/TarefasLocal';
import { useHaptico, useTema } from '../../tema/TemaContext';
import { PAGINA } from '../../tema/cores';
import Botao from '../../componentes/Botao';
import Cabecalho from '../../componentes/Cabecalho';
import Esqueleto from '../../componentes/Esqueleto';
import Superficie from '../../componentes/Superficie';
import Surgir from '../../componentes/Surgir';
import { nomePrioridade } from '../../componentes/CartaoTarefa';

function Linha({ rotulo, children }) {
  const { tema } = useTema();
  return (
    <View style={styles.linha}>
      <Text style={[styles.rotulo, { color: tema.textoMudo }]}>{rotulo}</Text>
      <View style={styles.valor}>{children}</View>
    </View>
  );
}

export default function DetalheTarefa() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { tema } = useTema();
  const vibrar = useHaptico();
  const insets = useSafeAreaInsets();
  const { estaFeita, alternar } = useTarefasLocal();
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

  const feita = tarefa ? estaFeita(tarefa) : false;

  function concluir() {
    if (feita) vibrar.selecao();
    else vibrar.sucesso();
    alternar(tarefa);
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Cabecalho titulo="Tarefa" />
      <ScrollView
        contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {tarefa === null && erro === '' && (
          <Superficie raio={22} style={styles.cartao}>
            <Esqueleto largura="80%" altura={22} />
            <Esqueleto largura="40%" altura={14} style={styles.esqueletoLinha} />
            <Esqueleto largura="60%" altura={14} style={styles.esqueletoLinha} />
            <Esqueleto largura="50%" altura={14} style={styles.esqueletoLinha} />
          </Superficie>
        )}

        {erro !== '' && (
          <View style={[styles.alerta, { backgroundColor: tema.erroFundo, borderColor: tema.erroBorda }]}>
            <Feather name="alert-circle" size={16} color={tema.erro} />
            <Text style={[styles.alertaTexto, { color: tema.erro }]}>{erro}</Text>
          </View>
        )}

        {tarefa !== null && (
          <Surgir>
            <Superficie raio={22} style={styles.cartao}>
              {/* Desafio do Dia 5: a mesma faixa colorida do cartão, no topo */}
              <View style={[styles.faixa, { backgroundColor: tarefa.prioridade_cor || tema.textoMudo }]} />
              <Text style={[styles.titulo, { color: tema.texto }]}>{tarefa.texto}</Text>

              <Linha rotulo="Prioridade">
                <View style={[styles.ponto, { backgroundColor: tarefa.prioridade_cor || tema.textoMudo }]} />
                <Text style={[styles.valorTexto, { color: tarefa.prioridade_cor || tema.texto }]}>
                  {nomePrioridade(tarefa.prioridade)}
                </Text>
              </Linha>

              {/* Na nossa API os campos se chamam projeto_nome e usuario_nome */}
              <Linha rotulo="Projeto">
                <Feather name="folder" size={16} color={tema.destaque} />
                <Text style={[styles.valorTexto, { color: tema.texto }]}>{tarefa.projeto_nome}</Text>
              </Linha>

              <Linha rotulo="Responsável">
                <Feather name="user" size={16} color={tema.destaque} />
                <Text style={[styles.valorTexto, { color: tema.texto }]}>{tarefa.usuario_nome}</Text>
              </Linha>

              <Linha rotulo="Situação">
                <View
                  style={[
                    styles.pilula,
                    { backgroundColor: feita ? tema.okFundo : 'rgba(245,158,11,0.15)' },
                  ]}
                >
                  <Text style={[styles.pilulaTexto, { color: feita ? tema.ok : tema.aviso }]}>
                    {feita ? 'Concluída' : 'Pendente'}
                  </Text>
                </View>
              </Linha>
            </Superficie>

            <Botao
              titulo={feita ? 'Reabrir tarefa' : 'Marcar como concluída'}
              icone={feita ? 'rotate-ccw' : 'check'}
              onPress={concluir}
              style={styles.botao}
            />
          </Surgir>
        )}

        <Botao
          titulo="Voltar para a lista"
          icone="arrow-left"
          variante="fantasma"
          onPress={() => router.back()}
          style={styles.botao}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  conteudo: { paddingHorizontal: PAGINA, paddingTop: 8 },
  cartao: { padding: 22, paddingTop: 28, overflow: 'hidden' },
  faixa: { position: 'absolute', top: 0, left: 0, right: 0, height: 6 },
  titulo: { fontSize: 22, fontWeight: '800', lineHeight: 28 },
  linha: { marginTop: 18 },
  rotulo: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  valor: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  valorTexto: { fontSize: 16, fontWeight: '500' },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  pilula: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  pilulaTexto: { fontSize: 13, fontWeight: '700' },
  botao: { marginTop: 16 },
  esqueletoLinha: { marginTop: 18 },
  alerta: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, padding: 12 },
  alertaTexto: { flex: 1, fontSize: 14 },
});