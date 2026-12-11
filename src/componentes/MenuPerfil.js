import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Avatar from './Avatar';
import Botao from './Botao';
import Superficie from './Superficie';
import { useTema } from '../tema/TemaContext';
import usePerfil from '../tema/usePerfil';

// Menu que sobe por baixo ao tocar no avatar
export default function MenuPerfil({ visivel, onFechar, onPerfil, onSair }) {
  const { tema } = useTema();
  const { nome, email } = usePerfil();
  const insets = useSafeAreaInsets();
  const [montado, setMontado] = useState(visivel);
  const cortina = useRef(new Animated.Value(0)).current;
  const folha = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visivel) {
      setMontado(true);
      cortina.setValue(0);
      folha.setValue(1);
      Animated.parallel([
        Animated.timing(cortina, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(folha, { toValue: 0, speed: 14, bounciness: 5, useNativeDriver: true }),
      ]).start();
    } else if (montado) {
      Animated.parallel([
        Animated.timing(cortina, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(folha, { toValue: 1, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]).start(() => setMontado(false));
    }
  }, [visivel]);

  return (
    <Modal visible={montado} transparent animationType="none" statusBarTranslucent onRequestClose={onFechar}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: tema.cortina, opacity: cortina }]}>
        <Pressable style={styles.flex} onPress={onFechar} />
      </Animated.View>

      <Animated.View
        style={[
          styles.posicao,
          { transform: [{ translateY: folha.interpolate({ inputRange: [0, 1], outputRange: [0, 520] }) }] },
        ]}
      >
        <Superficie raio={28} style={[styles.folha, { paddingBottom: insets.bottom + 24 }]}>
          <View style={[styles.alca, { backgroundColor: tema.textoMudo }]} />
          <Avatar tamanho={72} />
          <Text style={[styles.nome, { color: tema.texto }]}>{nome}</Text>
          <Text style={[styles.email, { color: tema.textoSuave }]}>{email}</Text>

          <View style={styles.selo}>
            <View style={[styles.ponto, { backgroundColor: tema.ok }]} />
            <Text style={[styles.seloTexto, { color: tema.textoSuave }]}>Token guardado no aparelho</Text>
          </View>

          <Botao titulo="Perfil e aparência" icone="sliders" onPress={onPerfil} style={styles.botao} />
          <Botao titulo="Sair da conta" icone="log-out" variante="perigo" onPress={onSair} style={styles.botao} />
        </Superficie>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  posicao: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  folha: {
    alignItems: 'center',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  alca: { width: 40, height: 4, borderRadius: 2, opacity: 0.5, marginBottom: 20 },
  nome: { fontSize: 22, fontWeight: '800', marginTop: 14 },
  email: { fontSize: 14, marginTop: 4 },
  selo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginBottom: 24 },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  seloTexto: { fontSize: 13 },
  botao: { alignSelf: 'stretch', marginBottom: 10 },
});