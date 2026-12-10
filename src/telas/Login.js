import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
<<<<<<< HEAD

export default function Login() {
=======
import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';

export default function Login() {
  const { login } = useAuth();
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [foco, setFoco] = useState('');
  const senhaRef = useRef(null);
  const scrollRef = useRef(null);
  const [teclado, setTeclado] = useState(0);
  const entrada = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrada, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

<<<<<<< HEAD
  // Empurra o conteúdo para cima quando o teclado abre
=======
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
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

<<<<<<< HEAD
  function entrar() {
=======
  async function entrar() {
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
    if (email.trim() === '' || senha === '') {
      setErro('Preencha o e-mail e a senha.');
      return;
    }
    setErro('');
    setCarregando(true);
<<<<<<< HEAD
    // Dia 3: aqui entra a chamada para a API
    setTimeout(() => {
      setCarregando(false);
      console.log('Entrando com', email);
    }, 1500);
=======
    try {
      const resposta = await api.post('/auth/login', {
        email: email.trim(),
        senha,
      });
      const { token, usuario } = resposta.data;
      await login(usuario, token);
    } catch (e) {
      setErro(mensagensDeErro(e).join('\n'));
    } finally {
      setCarregando(false);
    }
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
  }

  function esqueciSenha() {
    Alert.alert('Recuperar senha', 'Em breve você poderá redefinir sua senha por aqui.');
  }

  const animacao = {
    opacity: entrada,
    transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  };

  return (
    <View style={styles.tela}>
      <LinearGradient
        colors={['rgba(124,58,237,0.35)', 'rgba(124,58,237,0.08)', 'transparent']}
        style={styles.brilho}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.flex}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.conteudo, { paddingBottom: teclado + 16 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.centro, animacao]}>
            <Image source={require('../../assets/logo.png')} style={styles.logo} />
            <Text style={styles.nomeMarca}>TaskFlow</Text>

            <Text style={styles.titulo}>
              Bem-vindo{'\n'}
              <Text style={styles.destaque}>de volta.</Text>
            </Text>
            <Text style={styles.subtitulo}>Entre para ver suas tarefas</Text>

            <Text style={styles.rotulo}>E-MAIL</Text>
            <View style={[styles.campo, foco === 'email' && styles.campoFocado]}>
              <TextInput
                style={styles.input}
                placeholder="seu@email.com"
                placeholderTextColor="#5B5B6B"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
<<<<<<< HEAD
=======
                editable={!carregando}
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => senhaRef.current?.focus()}
                onFocus={() => setFoco('email')}
                onBlur={() => setFoco('')}
              />
            </View>

            <View style={styles.linhaRotulo}>
              <Text style={styles.rotulo}>SENHA</Text>
              <Pressable onPress={esqueciSenha} hitSlop={10}>
                <Text style={styles.link}>Esqueceu?</Text>
              </Pressable>
            </View>
            <View style={[styles.campo, foco === 'senha' && styles.campoFocado]}>
              <TextInput
                ref={senhaRef}
                style={styles.input}
                placeholder="Sua senha"
                placeholderTextColor="#5B5B6B"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
<<<<<<< HEAD
=======
                editable={!carregando}
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
                autoCapitalize="none"
                returnKeyType="go"
                onSubmitEditing={entrar}
                onFocus={() => setFoco('senha')}
                onBlur={() => setFoco('')}
              />
              <Pressable onPress={() => setMostrarSenha(!mostrarSenha)} hitSlop={10}>
                <Text style={styles.link}>{mostrarSenha ? 'Ocultar' : 'Mostrar'}</Text>
              </Pressable>
            </View>

            {erro !== '' && <Text style={styles.erro}>{erro}</Text>}

            <Pressable
              onPress={entrar}
              disabled={carregando}
<<<<<<< HEAD
=======
              accessibilityRole="button"
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
              style={({ pressed }) => [styles.botaoSombra, pressed && { opacity: 0.85 }]}
            >
              <LinearGradient
                colors={['#8B5CF6', '#6366F1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.botao}
              >
                {carregando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.textoBotao}>Entrar  →</Text>
                )}
              </LinearGradient>
            </Pressable>
          </Animated.View>

          <Text style={styles.rodape}>
            Não tem conta? <Text style={styles.rodapeForte}>Fale com o administrador</Text>
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tela: { flex: 1, backgroundColor: '#07070C' },
  brilho: { position: 'absolute', top: 0, left: 0, right: 0, height: 380 },
  conteudo: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
  centro: { flex: 1, justifyContent: 'center', paddingVertical: 24 },
  logo: { width: 64, height: 64, borderRadius: 18, alignSelf: 'center' },
  nomeMarca: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 28,
    letterSpacing: 0.5,
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 44,
    letterSpacing: -1,
  },
  destaque: { color: '#A78BFA' },
  subtitulo: {
    color: '#8A8A9A',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 36,
  },
  linhaRotulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  rotulo: { color: '#8A8A9A', fontSize: 12, fontWeight: '700', letterSpacing: 1.5, marginBottom: 8 },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111118',
    borderWidth: 1,
    borderColor: '#24242F',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 54,
  },
  campoFocado: { borderColor: '#8B5CF6', backgroundColor: '#14111F' },
  input: { flex: 1, color: '#FFFFFF', fontSize: 16 },
  link: { color: '#A78BFA', fontWeight: '700', fontSize: 14, marginBottom: 8 },
  erro: { color: '#F87171', marginTop: 12, textAlign: 'center' },
  botaoSombra: {
    marginTop: 28,
    borderRadius: 14,
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  botao: { height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  textoBotao: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  rodape: { color: '#6B6B7B', fontSize: 14, textAlign: 'center', marginTop: 16 },
  rodapeForte: { color: '#FFFFFF', fontWeight: '700' },
<<<<<<< HEAD
});
=======
});
>>>>>>> 37787cdda471d936d44b650b16e0c93fc14a48b2
