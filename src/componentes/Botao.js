import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import Pressionavel from './Pressionavel';
import Superficie from './Superficie';
import { useTema } from '../tema/TemaContext';

// variante: 'primario' (degradê), 'perigo' (vermelho) ou 'fantasma' (neutro)
export default function Botao({ titulo, onPress, carregando = false, variante = 'primario', icone, style }) {
  const { tema } = useTema();
  const cor = variante === 'perigo' ? tema.erro : variante === 'fantasma' ? tema.textoSuave : '#FFFFFF';

  const conteudo = carregando ? (
    <ActivityIndicator color={cor} />
  ) : (
    <View style={styles.linha}>
      <Text style={[styles.texto, { color: cor }]}>{titulo}</Text>
      {icone && <Feather name={icone} size={18} color={cor} />}
    </View>
  );

  if (variante === 'primario') {
    return (
      <Pressionavel
        onPress={onPress}
        disabled={carregando}
        accessibilityRole="button"
        style={[styles.sombra, { shadowColor: tema.a1 }, style]}
      >
        <LinearGradient
          colors={[tema.a1, tema.a2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.base}
        >
          {conteudo}
        </LinearGradient>
      </Pressionavel>
    );
  }

  if (variante === 'perigo') {
    return (
      <Pressionavel onPress={onPress} disabled={carregando} accessibilityRole="button" style={style}>
        <View style={[styles.base, { borderWidth: 1, borderColor: tema.erroBorda, backgroundColor: tema.erroFundo }]}>
          {conteudo}
        </View>
      </Pressionavel>
    );
  }

  return (
    <Pressionavel onPress={onPress} disabled={carregando} accessibilityRole="button" style={style}>
      <Superficie raio={16} style={styles.base}>
        {conteudo}
      </Superficie>
    </Pressionavel>
  );
}

const styles = StyleSheet.create({
  base: { height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sombra: {
    borderRadius: 16,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  texto: { fontSize: 16, fontWeight: '700' },
});