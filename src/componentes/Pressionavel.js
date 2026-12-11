import { useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import { useHaptico } from '../tema/TemaContext';

// Área tocável com efeito de mola e vibração leve
export default function Pressionavel({
  children,
  style,
  onPress,
  disabled,
  escala = 0.96,
  haptico = true,
  ...resto
}) {
  const vibrar = useHaptico();
  const valor = useRef(new Animated.Value(1)).current;

  function aoPressionar() {
    Animated.spring(valor, { toValue: escala, speed: 50, bounciness: 0, useNativeDriver: true }).start();
  }
  function aoSoltar() {
    Animated.spring(valor, { toValue: 1, speed: 20, bounciness: 10, useNativeDriver: true }).start();
  }
  function aoTocar() {
    if (haptico) vibrar.leve();
    onPress?.();
  }

  return (
    <Animated.View style={[style, { transform: [{ scale: valor }] }]}>
      <Pressable
        onPress={aoTocar}
        onPressIn={aoPressionar}
        onPressOut={aoSoltar}
        disabled={disabled}
        {...resto}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}