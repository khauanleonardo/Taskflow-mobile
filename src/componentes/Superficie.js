import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTema } from '../tema/TemaContext';
import { comAlfa } from '../tema/cores';

// Fundo de cartões, campos e abas. Sólido por padrão; vidro quando a pessoa escolhe.
export default function Superficie({ children, style, raio = 16, tom, gradiente, ...resto }) {
  const { tema, prefs, vidro } = useTema();
  const i = prefs.intensidade / 100;

  if (!vidro) {
    if (gradiente) {
      return (
        <View style={[{ borderRadius: raio, overflow: 'hidden' }, style]} {...resto}>
          <LinearGradient
            colors={gradiente}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {children}
        </View>
      );
    }
    return (
      <View
        style={[
          {
            backgroundColor: tom === 'ok' ? tema.okFundo : tema.superficie,
            borderColor: tom === 'ok' ? tema.okBorda : tema.borda,
            borderWidth: 1,
            borderRadius: raio,
          },
          style,
        ]}
        {...resto}
      >
        {children}
      </View>
    );
  }

  const reforco = Platform.OS === 'ios' ? 0 : 0.05;
  const fundoAlfa = (tema.modoEscuro ? 0.05 + i * 0.1 : 0.28 + i * 0.38) + reforco;
  const brilhoAlfa = 0.08 + i * 0.14;
  const borda = tema.modoEscuro
    ? `rgba(255,255,255,${(0.1 + i * 0.2).toFixed(3)})`
    : 'rgba(110,90,170,0.22)';

  return (
    <View
      style={[{ borderRadius: raio, borderWidth: 1, borderColor: borda, overflow: 'hidden' }, style]}
      {...resto}
    >
      {Platform.OS === 'ios' && (
        <BlurView
          intensity={20 + i * 80}
          tint={tema.modoEscuro ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      )}
      {gradiente ? (
        <LinearGradient
          colors={[comAlfa(gradiente[0], 0.62), comAlfa(gradiente[1], 0.5)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(255,255,255,${fundoAlfa.toFixed(3)})` }]}
        />
      )}
      {tom === 'ok' && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: comAlfa('#34D399', 0.16) }]} />
      )}
      <LinearGradient
        colors={[`rgba(255,255,255,${brilhoAlfa.toFixed(3)})`, 'rgba(255,255,255,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 0.9 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}