import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';
import { useHaptico, useTema } from '../tema/TemaContext';
import Botao from '../componentes/Botao';
import Campo from '../componentes/Campo';
import Superficie from '../componentes/Superficie';
import Surgir from '../componentes/Surgir';

export default function Login() {
  const { login } = useAuth();
  const { tema } = useTema();
  const vibrar = useHaptico();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [teclado, setTeclado] = useState(0);
  const senhaRef = useRef(null);
  const scrollRef = useRef(null);
  const tremor = useRef(new Animated.Value(0)).current;
  const respiro = useRef(new Animated.Value(0)).current;

  // Logo respirando
  useEffect(() => {
    const passo = (toValue) =>
      Animated.timing(respiro, { toValue, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const laco = Animated.loop(Animated.sequence([passo(1), passo(0)]));
    laco.start();
    return () => laco.stop();
  }, []);

  // Empurra o conteúdo quando o teclado abre
  useEffect(() => {
    const abrir = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setTeclado(e.endCoordinates.height);
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
      }
    );
    const fechar = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setTeclado(0)
    );
    return () => {
      abrir.remove();
      fechar.remove();
    };
  }, []);

  function tremer() {
    vibrar.erro();
    const passo = (toValue) => Animated.timing(tremor, { toValue, duration: 50, useNativeDriver: true });
    Animated.sequence([passo(10), passo(-10), passo(8), passo(-8), passo(0)]).start();
  }

  async function entrar() {
    if (email.trim() === '' || senha === '') {
      setErro('Preencha o e-mail e a senha.');
      tremer();
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      const resposta = await api.post('/auth/login', {
        email: email.trim(),
        senha,
      });
      const { token, usuario } = resposta.data;
      vibrar.sucesso();
      await login(usuario, token);
    } catch (e) {
      setErro(mensagensDeErro(e).join('\n'));
      tremer();
    } finally {
      setCarregando(false);
    }
  }

  function esqueciSenha() {
    Alert.alert('Recuperar senha', 'Em breve você poderá redefinir sua senha por aqui.');
  }

  return (
    <SafeAreaView style={styles.flex}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.conteudo, { paddingBottom: teclado + 16 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.centro}>
          <Surgir style={styles.marca}>
            <Animated.View
              style={{
                transform: [{ scale: respiro.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }],
              }}
            >
              <Image source={require('../../assets/logo.png')} style={styles.logo} />
            </Animated.View>
            <Text style={[styles.nomeMarca, { color: tema.texto }]}>TaskFlow</Text>
          </Surgir>

          <Surgir atraso={100}>
            <Text style={[styles.titulo, { color: tema.texto }]}>
              Bem-vindo{'\n'}
              <Text style={{ color: tema.destaque }}>de volta.</Text>
            </Text>
            <Text style={[styles.subtitulo, { color: tema.textoSuave }]}>Entre para ver suas tarefas</Text>
          </Surgir>

          <Surgir atraso={200}>
            <Animated.View style={{ transform: [{ translateX: tremor }] }}>
              <Superficie raio={24} style={styles.cartao}>
                <Campo
                  rotulo="E-mail"
                  icone="mail"
                  valor={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  editable={!carregando}
                  invalido={erro !== ''}
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => senhaRef.current?.focus()}
                />
                <View style={styles.entre} />
                <Campo
                  ref={senhaRef}
                  rotulo="Senha"
                  icone="lock"
                  senha
                  valor={senha}
                  onChangeText={setSenha}
                  autoCapitalize="none"
                  editable={!carregando}
                  invalido={erro !== ''}
                  returnKeyType="go"
                  onSubmitEditing={entrar}
                />

                <Pressable onPress={esqueciSenha} hitSlop={10} style={styles.esqueci}>
                  <Text style={[styles.link, { color: tema.destaque }]}>Esqueceu a senha?</Text>
                </Pressable>

                {erro !== '' && (
                  <Surgir key={erro} distancia={-8} duracao={250}>
                    <View style={[styles.alerta, { backgroundColor: tema.erroFundo, borderColor: tema.erroBorda }]}>
                      <Feather name="alert-circle" size={16} color={tema.erro} />
                      <Text style={[styles.alertaTexto, { color: tema.erro }]}>{erro}</Text>
                    </View>
                  </Surgir>
                )}

                <Botao titulo="Entrar" icone="arrow-right" carregando={carregando} onPress={entrar} />
              </Superficie>
            </Animated.View>
          </Surgir>
        </View>

        <Surgir atraso={400}>
          <Text style={[styles.rodape, { color: tema.textoMudo }]}>
            Não tem conta? <Text style={{ color: tema.texto, fontWeight: '700' }}>Fale com o administrador</Text>
          </Text>
        </Surgir>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  conteudo: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16 },
  centro: { flex: 1, justifyContent: 'center', paddingVertical: 16 },
  marca: { alignItems: 'center' },
  logo: { width: 68, height: 68, borderRadius: 20 },
  nomeMarca: { fontSize: 16, fontWeight: '600', marginTop: 10, marginBottom: 24, letterSpacing: 0.5 },
  titulo: { fontSize: 38, fontWeight: '800', textAlign: 'center', lineHeight: 44, letterSpacing: -1 },
  subtitulo: { fontSize: 16, textAlign: 'center', marginTop: 10, marginBottom: 28 },
  cartao: { padding: 20 },
  entre: { height: 14 },
  esqueci: { alignSelf: 'flex-end', marginTop: 14, marginBottom: 18 },
  link: { fontWeight: '700', fontSize: 14 },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  alertaTexto: { flex: 1, fontSize: 14 },
  rodape: { fontSize: 14, textAlign: 'center', marginTop: 8 },
});