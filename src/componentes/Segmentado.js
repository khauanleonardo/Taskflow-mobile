import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Superficie from './Superficie';
import { useHaptico, useTema } from '../tema/TemaContext';
import { comAlfa } from '../tema/cores';

// Abas com indicador que desliza. opcoes: [{ valor, rotulo, icone?, extra? }]
export default function Segmentado({ opcoes, valor, onChange }) {
  const { tema } = useTema();
  const vibrar = useHaptico();
  const indice = Math.max(0, opcoes.findIndex((o) => o.valor === valor));
  const [largura, setLargura] = useState(0);
  const posicao = useRef(new Animated.Value(indice)).current;

  useEffect(() => {
    Animated.spring(posicao, { toValue: indice, speed: 18, bounciness: 6, useNativeDriver: true }).start();
  }, [indice]);

  const larguraOpcao = largura > 0 ? (largura - 8) / opcoes.length : 0;

  return (
    <Superficie raio={14} style={styles.caixa} onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
      {largura > 0 && (
        <Animated.View
          style={[
            styles.indicador,
            {
              width: larguraOpcao,
              backgroundColor: comAlfa(tema.a1, tema.modoEscuro ? 0.28 : 0.16),
              transform: [
                {
                  translateX: posicao.interpolate({
                    inputRange: opcoes.map((_, i) => i),
                    outputRange: opcoes.map((_, i) => i * larguraOpcao),
                  }),
                },
              ],
            },
          ]}
        />
      )}
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            style={styles.opcao}
            onPress={() => {
              vibrar.selecao();
              onChange(o.valor);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
          >
            <View style={styles.conteudo}>
              {o.icone && <Feather name={o.icone} size={15} color={ativo ? tema.texto : tema.textoMudo} />}
              <Text style={[styles.texto, { color: ativo ? tema.texto : tema.textoMudo }]}>
                {o.rotulo}
                {o.extra !== undefined && <Text style={{ color: tema.destaque }}> {o.extra}</Text>}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </Superficie>
  );
}

const styles = StyleSheet.create({
  caixa: { flexDirection: 'row', height: 46, padding: 3 },
  indicador: { position: 'absolute', top: 3, left: 3, height: 38, borderRadius: 11 },
  opcao: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  conteudo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  texto: { fontSize: 13, fontWeight: '700' },
});