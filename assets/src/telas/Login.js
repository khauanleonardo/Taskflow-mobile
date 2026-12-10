import {
    Image,
    KeyboardAvoidingView,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState('');

    return (
        <SafeAreaView style={styles.tela}>
            <KeyboardAvoidingView behavior="padding" style={styles.conteudo}>
                <Image
                    source={require('../../logo.png')}
                    style={styles.logo}
                />
                <Text style={styles.titulo}>taskflow</Text>
                <Text style={styles.subtitulo}>Entre para ver suas tarefas</Text>
                <TextInput
                    style={styles.input}
                    placeholder="seu@email.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                />
                <TextInput
                    placeholder="Senha"
                    style={styles.input}
                    value={senha}
                    onChangeText={setSenha}
                    secureTextEntry={!mostrarSenha}
                />
                <Pressable onPress={() => setMostrarSenha(!mostrarSenha)}>
                    <Text>{mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}</Text>
                </Pressable>
                {erro ? <Text>{erro}</Text> : null}
                <Pressable
                    style={styles.botao}
                    onPress={() => setErro(email && senha ? '' : 'Preencha email e senha.')}
                >
                    <Text style={styles.botaoTexto}>Entrar</Text>
                </Pressable>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
    },
    conteudo: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        width: 120,
        height: 120,
        resizeMode: 'contain',
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    subtitulo: {
        fontSize: 16,
    },
});