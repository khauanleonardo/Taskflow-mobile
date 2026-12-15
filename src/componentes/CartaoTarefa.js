import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Pressionavel from './Pressionavel';
import Superficie from './Superficie';
import Surgir from './Surgir';
import { useTema } from '../tema/TemaContext';

// A API manda "alta", "media", "baixa", "urgente": aqui vira "Alta", "Média"...
const NOMES_PRIORIDADE = { alta: 'Alta', media: 'Média', baixa: 'Baixa', urgente: 'Urgente' };

export function nomePrioridade(prioridade) {
  if (!prioridade) return '';
  return NOMES_PRIORIDADE[prioridade] || prioridade;
}

// Um cartão da lista (Dia 5): faixa na cor da prioridade, projeto · responsável,
// a prioridade com a bolinha e o selo "Concluída".
export default function CartaoTarefa({ tarefa, feita, indice = 0, onPress, onAbrir, onAlternar }) {
  const { tema } = useTema();
  const concluida = feita ?? !!tarefa.concluida_em;
  const cor = tarefa.prioridade_cor || tema.textoMudo;
  const pulo = useRef(new Animated.Value(1)).current;
  const primeira = useRef(true);

  // Pulinho no círculo quando marca ou desmarca
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    Animated.sequence([
      Animated.timing(pulo, { toValue: 1.25, duration: 110, useNativeDriver: true }),
      Animated.spring(pulo, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  }, [concluida]);

  // Na nossa API os campos se chamam projeto_nome e usuario_nome
  const detalhe = [tarefa.projeto_nome, tarefa.usuario_nome].filter(Boolean).join(' · ');

  return (
    <Surgir atraso={Math.min(indice, 8) * 70} distancia={24} style={styles.espaco}>
      <Pressionavel
        onPress={onPress || onAbrir}
        haptico={false}
        escala={0.98}
        accessibilityRole="button"
        accessibilityLabel={`${tarefa.texto}, prioridade ${nomePrioridade(tarefa.prioridade)}${concluida ? ', concluída' : ''}`}
      >
        <Superficie tom={concluida ? 'ok' : undefined} raio={18} style={styles.cartao}>
          {/* A faixa: uma View fina pintada com a cor da prioridade */}
          <View style={[styles.faixa, { backgroundColor: cor }]} />

          <View style={styles.linha}>
            {onAlternar && (
              <Pressable
                onPress={onAlternar}
                hitSlop={10}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: concluida }}
                accessibilityLabel="Marcar como concluída"
              >
                <Animated.View
                  style={[
                    styles.marca,
                    {
                      borderColor: concluida ? tema.ok : tema.textoMudo,
                      backgroundColor: concluida ? tema.ok : 'transparent',
                      transform: [{ scale: pulo }],
                    },
                  ]}
                >
                  {concluida && <Feather name="check" size={16} color="#FFFFFF" />}
                </Animated.View>
              </Pressable>
            )}

            <View style={styles.conteudo}>
              <Text
                numberOfLines={2}
                style={[
                  styles.texto,
                  { color: concluida ? tema.textoMudo : tema.texto },
                  concluida && styles.textoConcluido,
                ]}
              >
                {tarefa.texto}
              </Text>

              {detalhe !== '' && (
                <Text numberOfLines={1} style={[styles.detalhe, { color: tema.textoSuave }]}>
                  {detalhe}
                </Text>
              )}

              <View style={styles.rodape}>
                <Text style={[styles.prioridade, { color: cor }]}>● {nomePrioridade(tarefa.prioridade)}</Text>
                {concluida && (
                  <Text style={[styles.selo, { color: tema.ok, backgroundColor: tema.okFundo, borderColor: tema.okBorda }]}>
                    Concluída
                  </Text>
                )}
              </View>
            </View>

            <Feather name="chevron-right" size={20} color={tema.textoMudo} />
          </View>
        </Superficie>
      </Pressionavel>
    </Surgir>
  );
}

const styles = StyleSheet.create({
  espaco: { marginBottom: 12 },
  cartao: { overflow: 'hidden' },
  faixa: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingLeft: 20, paddingRight: 14 },
  marca: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: { flex: 1, gap: 6 },
  texto: { fontSize: 16, fontWeight: '700' },
  textoConcluido: { textDecorationLine: 'line-through' },
  detalhe: { fontSize: 13 },
  rodape: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prioridade: { fontSize: 13, fontWeight: '700' },
  selo: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
});