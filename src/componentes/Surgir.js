import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useTema } from '../tema/TemaContext';

// Faz o conteúdo surgir deslizando e aparecendo
export default function Surgir({ children, atraso = 0, distancia = 20, duracao = 500, style }) {
  const { prefs } = useTema();
  const valor = useRef(new Animated.Value(prefs.reduzir ? 1 : 0)).current;

  useEffect(() => {
    if (prefs.reduzir) {
      valor.setValue(1);
      return;
    }
    Animated.timing(valor, {
      toValue: 1,
      duration: duracao,
      delay: atraso,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: valor,
          transform: [
            { translateY: valor.interpolate({ inputRange: [0, 1], outputRange: [distancia, 0] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}