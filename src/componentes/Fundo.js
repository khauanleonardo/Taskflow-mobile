import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useTema } from '../tema/TemaContext';
import { comAlfa } from '../tema/cores';

// Vai e volta suave (0 → 1 → 0). Parado quando "reduzir animações" está ligado.
function useVaiVolta(duracao, parado) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (parado) {
      v.setValue(0);
      return undefined;
    }
    const passo = (toValue) =>
      Animated.timing(v, { toValue, duration: duracao, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const laco = Animated.loop(Animated.sequence([passo(1), passo(0)]));
    laco.start();
    return () => laco.stop();
  }, [duracao, parado]);
  return v;
}

function Bolha({ id, tamanho, cor, forca, topo, esquerda, dx, dy, duracao, parado }) {
  const v = useVaiVolta(duracao, parado);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: topo,
        left: esquerda,
        width: tamanho,
        height: tamanho,
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
        ],
      }}
    >
      <Svg width={tamanho} height={tamanho}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={cor} stopOpacity={forca} />
            <Stop offset="100%" stopColor={cor} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={tamanho} height={tamanho} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

function Reflexo({ largura, cor, parado }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (parado) {
      v.setValue(0);
      return undefined;
    }
    const laco = Animated.loop(
      Animated.timing(v, { toValue: 1, duration: 8000, easing: Easing.linear, useNativeDriver: true })
    );
    laco.start();
    return () => laco.stop();
  }, [parado]);

  const faixa = largura * 0.6;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: faixa,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-faixa, largura] }) }],
      }}
    >
      <LinearGradient
        colors={[comAlfa(cor, 0), comAlfa(cor, 0.16), comAlfa(cor, 0)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

function Onda({ largura, base, cor, opacidade, duracao, inverter, parado }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (parado) {
      v.setValue(0);
      return undefined;
    }
    const laco = Animated.loop(
      Animated.timing(v, { toValue: 1, duration: duracao, easing: Easing.linear, useNativeDriver: true })
    );
    laco.start();
    return () => laco.stop();
  }, [duracao, parado]);

  const caminho = `M0 50 Q${largura / 4} 10 ${largura / 2} 50 T${largura} 50 T${largura * 1.5} 50 T${largura * 2} 50 V150 H0 Z`;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: base,
        left: 0,
        width: largura * 2,
        height: 150,
        transform: [
          {
            translateX: v.interpolate({
              inputRange: [0, 1],
              outputRange: inverter ? [-largura, 0] : [0, -largura],
            }),
          },
        ],
      }}
    >
      <Svg width={largura * 2} height={150}>
        <Path d={caminho} fill={cor} fillOpacity={opacidade} />
      </Svg>
    </Animated.View>
  );
}

function Particula({ x, y, r, dx, dy, dur, cor, parado }) {
  const v = useVaiVolta(dur, parado);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        backgroundColor: cor,
        opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 0.9, 0.3] }),
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
        ],
      }}
    />
  );
}

// Fundo animado de todo o app (fica atrás das telas)
export default function Fundo() {
  const { tema, prefs } = useTema();
  const { width: L, height: A } = useWindowDimensions();
  const parado = prefs.reduzir;

  const sementes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        x: Math.random() * L,
        y: Math.random() * A,
        r: 1.5 + Math.random() * 2.5,
        dx: (Math.random() - 0.5) * 90,
        dy: (Math.random() - 0.5) * 90,
        dur: 5000 + Math.random() * 6000,
      })),
    [L, A]
  );

  const forca = tema.modoEscuro ? 0.55 : 0.4;
  const brilhoTopo = (
    <LinearGradient
      colors={[comAlfa(tema.a1, tema.modoEscuro ? 0.24 : 0.2), comAlfa(tema.a1, 0)]}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 260 }}
    />
  );

  let conteudo = brilhoTopo;

  if (prefs.fundo === 'aurora') {
    conteudo = (
      <>
        <Bolha id="b1" tamanho={340} cor={tema.a1} forca={forca} topo={-100} esquerda={-110} dx={70} dy={90} duracao={9000} parado={parado} />
        <Bolha id="b2" tamanho={320} cor={tema.a2} forca={forca * 0.9} topo={A * 0.25} esquerda={L * 0.4} dx={-90} dy={60} duracao={12000} parado={parado} />
        <Bolha id="b3" tamanho={310} cor={tema.destaque} forca={forca * 0.7} topo={A * 0.65} esquerda={-90} dx={80} dy={-80} duracao={14000} parado={parado} />
        <Reflexo largura={L} cor={tema.a1} parado={parado} />
      </>
    );
  } else if (prefs.fundo === 'ondas') {
    conteudo = (
      <>
        {brilhoTopo}
        <Onda largura={L} base={140} cor={tema.a2} opacidade={0.14} duracao={13000} inverter parado={parado} />
        <Onda largura={L} base={70} cor={tema.a1} opacidade={0.18} duracao={10000} parado={parado} />
        <Onda largura={L} base={-10} cor={tema.a2} opacidade={0.26} duracao={8000} inverter parado={parado} />
      </>
    );
  } else if (prefs.fundo === 'particulas') {
    conteudo = (
      <>
        {brilhoTopo}
        {sementes.map((s) => (
          <Particula key={s.id} {...s} cor={tema.a1} parado={parado} />
        ))}
      </>
    );
  }

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {conteudo}
    </View>
  );
}