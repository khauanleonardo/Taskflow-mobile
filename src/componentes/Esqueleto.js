import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { useTema } from '../tema/TemaContext';

// Bloco pulsando enquanto os dados carregam
export default function Esqueleto({ largura = '100%', altura = 16, raio = 8, style }) {
  const { tema } = useTema();
  const opacidade = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const laco = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidade, { toValue: 0.9, duration: 700, useNativeDriver: true }),
        Animated.timing(opacidade, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    laco.start();
    return () => laco.stop();
  }, []);

  return (
    <Animated.View
      style={[
        { width: largura, height: altura, borderRadius: raio, backgroundColor: tema.borda, opacity: opacidade },
        style,
      ]}
    />
  );
}