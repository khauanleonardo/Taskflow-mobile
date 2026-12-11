import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Pressionavel from './Pressionavel';
import Superficie from './Superficie';
import Surgir from './Surgir';
import { useTema } from '../tema/TemaContext';

export default function CartaoTarefa({ tarefa, feita, indice, onAbrir, onAlternar }) {
  const { tema } = useTema();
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
  }, [feita]);

  const subtitulo = [tarefa.prioridade, tarefa.projeto_nome].filter(Boolean).join(' · ');

  return (
    <Surgir atraso={Math.min(indice, 8) * 70} distancia={24} style={styles.espaco}>
      <Pressionavel onPress={onAbrir} haptico={false} escala={0.98} accessibilityRole="button">
        <Superficie tom={feita ? 'ok' : undefined} raio={18} style={styles.cartao}>
          <Pressable
            onPress={onAlternar}
            hitSlop={10}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: feita }}
          >
            <Animated.View
              style={[
                styles.marca,
                {
                  borderColor: feita ? tema.ok : tema.textoMudo,
                  backgroundColor: feita ? tema.ok : 'transparent',
                  transform: [{ scale: pulo }],
                },
              ]}
            >
              {feita && <Feather name="check" size={16} color="#FFFFFF" />}
            </Animated.View>
          </Pressable>

          <View style={styles.textos}>
            <Text
              numberOfLines={2}
              style={[
                styles.titulo,
                { color: feita ? tema.textoMudo : tema.texto },
                feita && styles.riscado,
              ]}
            >
              {tarefa.texto}
            </Text>
            {subtitulo !== '' && (
              <View style={styles.sub}>
                <View style={[styles.ponto, { backgroundColor: tarefa.prioridade_cor || tema.textoMudo }]} />
                <Text numberOfLines={1} style={[styles.subTexto, { color: tema.textoSuave }]}>
                  {subtitulo}
                </Text>
              </View>
            )}
          </View>

          <Feather name="chevron-right" size={20} color={tema.textoMudo} />
        </Superficie>
      </Pressionavel>
    </Surgir>
  );
}

const styles = StyleSheet.create({
  espaco: { marginBottom: 12 },
  cartao: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  marca: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: { flex: 1 },
  titulo: { fontSize: 16, fontWeight: '600' },
  riscado: { textDecorationLine: 'line-through' },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  subTexto: { flexShrink: 1, fontSize: 13 },
});