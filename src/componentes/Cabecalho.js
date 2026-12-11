import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Pressionavel from './Pressionavel';
import { useTema } from '../tema/TemaContext';
import { PAGINA } from '../tema/cores';

// Cabeçalho com seta de voltar e título centralizado
export default function Cabecalho({ titulo }) {
  const { tema } = useTema();
  const router = useRouter();

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View style={styles.barra}>
      <Pressionavel onPress={voltar} accessibilityRole="button" accessibilityLabel="Voltar">
        <View style={styles.lado}>
          <Feather name="arrow-left" size={22} color={tema.destaque} />
        </View>
      </Pressionavel>
      <Text style={[styles.titulo, { color: tema.texto }]} numberOfLines={1}>
        {titulo}
      </Text>
      <View style={styles.lado} />
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAGINA - 10,
  },
  lado: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  titulo: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700' },
});