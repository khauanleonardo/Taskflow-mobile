import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useHaptico, useTema } from '../tema/TemaContext';

// Opções tocáveis ("chips"): só uma fica marcada por vez (Dia 6)
// opcoes: lista de { valor, texto } e, se quiser, uma cor para a bolinha
export default function SeletorOpcoes({ rotulo, opcoes, valor, onMudar }) {
  const { tema } = useTema();
  const vibrar = useHaptico();

  return (
    <View style={styles.bloco}>
      <Text style={[styles.rotulo, { color: tema.textoSuave }]}>{rotulo}</Text>
      <View style={styles.linha}>
        {opcoes.map((opcao) => {
          const marcada = opcao.valor === valor;
          return (
            <Pressable
              key={opcao.valor}
              onPress={() => {
                vibrar.selecao();
                onMudar(opcao.valor);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: marcada }}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: tema.superficie, borderColor: tema.borda },
                marcada && { backgroundColor: tema.a1, borderColor: tema.a1 },
                pressed && styles.chipPressionado,
              ]}
            >
              {opcao.cor && (
                <View
                  style={[
                    styles.ponto,
                    { backgroundColor: opcao.cor },
                    marcada && styles.pontoMarcado,
                  ]}
                />
              )}
              <Text style={[styles.texto, { color: marcada ? '#FFFFFF' : tema.texto }, marcada && styles.textoMarcado]}>
                {opcao.texto}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloco: { marginBottom: 20 },
  rotulo: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 16,
  },
  chipPressionado: { opacity: 0.8 },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  pontoMarcado: { borderWidth: 1, borderColor: '#FFFFFF' },
  texto: { fontSize: 14, fontWeight: '500' },
  textoMarcado: { fontWeight: '700' },
});