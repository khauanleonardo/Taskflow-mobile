import { forwardRef, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../tema/TemaContext';
import { comAlfa } from '../tema/cores';

// Campo de texto com rótulo que sobe. Todas as cores vêm do tema (nada fica preto no modo claro).
const Campo = forwardRef(function Campo(
  { rotulo, icone, valor, onChangeText, senha = false, invalido = false, ...resto },
  ref
) {
  const { tema, vidro } = useTema();
  const [foco, setFoco] = useState(false);
  const [ver, setVer] = useState(false);
  const flutuar = useRef(new Animated.Value(valor ? 1 : 0)).current;
  const realce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(flutuar, { toValue: foco || valor ? 1 : 0, duration: 160, useNativeDriver: false }).start();
  }, [foco, valor]);

  useEffect(() => {
    Animated.timing(realce, { toValue: foco ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [foco]);

  let fundo = tema.superficie;
  if (vidro) fundo = tema.modoEscuro ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.6)';
  const bordaBase = vidro && tema.modoEscuro ? 'rgba(255,255,255,0.16)' : tema.borda;
  const borda = invalido
    ? tema.erro
    : realce.interpolate({ inputRange: [0, 1], outputRange: [bordaBase, tema.a1] });

  return (
    <Animated.View style={[styles.caixa, { backgroundColor: fundo, borderColor: borda }]}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: comAlfa(tema.a1, 0.12), opacity: realce }]}
      />
      <Feather name={icone} size={20} color={foco ? tema.destaque : tema.textoMudo} />
      <View style={styles.conteudo}>
        <Animated.Text
          pointerEvents="none"
          style={[
            styles.rotulo,
            {
              top: flutuar.interpolate({ inputRange: [0, 1], outputRange: [19, 8] }),
              fontSize: flutuar.interpolate({ inputRange: [0, 1], outputRange: [16, 11] }),
              color: foco ? tema.destaque : tema.textoMudo,
            },
          ]}
        >
          {rotulo}
        </Animated.Text>
        <TextInput
          ref={ref}
          style={[styles.input, { color: tema.texto, backgroundColor: 'transparent' }]}
          value={valor}
          onChangeText={onChangeText}
          secureTextEntry={senha && !ver}
          selectionColor={tema.destaque}
          cursorColor={tema.destaque}
          keyboardAppearance={tema.modoEscuro ? 'dark' : 'light'}
          underlineColorAndroid="transparent"
          onFocus={() => setFoco(true)}
          onBlur={() => setFoco(false)}
          {...resto}
        />
      </View>
      {senha && (
        <Pressable onPress={() => setVer(!ver)} hitSlop={12} accessibilityLabel="Mostrar ou ocultar senha">
          <Feather name={ver ? 'eye-off' : 'eye'} size={20} color={tema.textoSuave} />
        </Pressable>
      )}
    </Animated.View>
  );
});

export default Campo;

const styles = StyleSheet.create({
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 60,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  conteudo: { flex: 1, height: 60, justifyContent: 'center' },
  rotulo: { position: 'absolute', left: 0 },
  input: {
    height: 60,
    paddingTop: 20,
    paddingBottom: 0,
    fontSize: 16,
    includeFontPadding: false,
  },
});