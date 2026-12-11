import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text } from 'react-native';

// Número que sobe (ou desce) até o valor
export default function ContadorAnimado({ valor, sufixo = '', style }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [texto, setTexto] = useState('0');

  useEffect(() => {
    const id = anim.addListener(({ value }) => setTexto(String(Math.round(value))));
    Animated.timing(anim, {
      toValue: valor,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => anim.removeListener(id);
  }, [valor]);

  return (
    <Text style={style}>
      {texto}
      {sufixo}
    </Text>
  );
}