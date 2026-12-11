import { Image, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTema } from '../tema/TemaContext';
import usePerfil from '../tema/usePerfil';

// Foto da pessoa, ou as iniciais num círculo colorido
export default function Avatar({ tamanho = 44 }) {
  const { tema } = useTema();
  const { iniciais, foto } = usePerfil();
  const base = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 };

  if (foto) {
    return <Image source={{ uri: foto }} style={base} />;
  }

  return (
    <LinearGradient
      colors={[tema.a1, tema.a2]}
      style={[base, { alignItems: 'center', justifyContent: 'center' }]}
    >
      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: tamanho * 0.38 }}>{iniciais}</Text>
    </LinearGradient>
  );
}