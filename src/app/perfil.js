import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import Slider from '@react-native-community/slider';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../contextos/AuthContext';
import { useHaptico, useTema } from '../tema/TemaContext';
import usePerfil from '../tema/usePerfil';
import { DESTAQUES, PAGINA } from '../tema/cores';
import Avatar from '../componentes/Avatar';
import Botao from '../componentes/Botao';
import Cabecalho from '../componentes/Cabecalho';
import Campo from '../componentes/Campo';
import Pressionavel from '../componentes/Pressionavel';
import Segmentado from '../componentes/Segmentado';
import Superficie from '../componentes/Superficie';
import Surgir from '../componentes/Surgir';

const TEMAS = [
  { valor: 'escuro', rotulo: 'Escuro', icone: 'moon' },
  { valor: 'claro', rotulo: 'Claro', icone: 'sun' },
  { valor: 'auto', rotulo: 'Auto', icone: 'smartphone' },
];

const ESTILOS = [
  { valor: 'solido', rotulo: 'Sólido', icone: 'square' },
  { valor: 'vidro', rotulo: 'Vidro', icone: 'layers' },
];

const FUNDOS = [
  { valor: 'aurora', rotulo: 'Aurora', icone: 'wind' },
  { valor: 'particulas', rotulo: 'Partículas', icone: 'star' },
  { valor: 'ondas', rotulo: 'Ondas', icone: 'activity' },
  { valor: 'off', rotulo: 'Desligado', icone: 'slash' },
];

function Secao({ titulo, children }) {
  const { tema } = useTema();
  return (
    <View style={styles.secao}>
      <Text style={[styles.secaoTitulo, { color: tema.textoMudo }]}>{titulo}</Text>
      {children}
    </View>
  );
}

function LinhaSwitch({ rotulo, valor, onChange }) {
  const { tema } = useTema();
  return (
    <Superficie raio={16} style={styles.linhaSwitch}>
      <Text style={[styles.linhaTexto, { color: tema.texto }]}>{rotulo}</Text>
      <Switch
        value={valor}
        onValueChange={onChange}
        trackColor={{ false: tema.borda, true: tema.a1 }}
        thumbColor="#FFFFFF"
      />
    </Superficie>
  );
}

export default function Perfil() {
  const { tema, prefs, foto, atualizar, restaurar, definirFoto } = useTema();
  const { usuario, logout } = useAuth();
  const { email } = usePerfil();
  const insets = useSafeAreaInsets();
  const vibrar = useHaptico();
  const [nome, setNome] = useState(prefs.nome || usuario?.nome || '');

  async function escolherFoto() {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
        base64: true,
      });
      if (!r.canceled && r.assets?.[0]?.base64) {
        await definirFoto(`data:image/jpeg;base64,${r.assets[0].base64}`);
      }
    } catch (e) {
      Alert.alert('Não foi possível abrir as fotos', 'Tente de novo.');
    }
  }

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja mesmo sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  }

  function alterarVibracao(valor) {
    atualizar({ vibracao: valor });
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Cabecalho titulo="Perfil e aparência" />
      <ScrollView
        contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Surgir style={styles.foto}>
          <View>
            <Avatar tamanho={96} />
            <Pressionavel
              onPress={escolherFoto}
              accessibilityRole="button"
              accessibilityLabel="Trocar foto"
              style={styles.camera}
            >
              <View style={[styles.cameraBotao, { backgroundColor: tema.a1, borderColor: tema.fundo }]}>
                <Feather name="camera" size={15} color="#FFFFFF" />
              </View>
            </Pressionavel>
          </View>
          <Text style={[styles.email, { color: tema.textoSuave }]}>{email}</Text>
          <View style={styles.links}>
            <Text style={[styles.link, { color: tema.destaque }]} onPress={escolherFoto}>
              Escolher foto
            </Text>
            {foto && (
              <Text style={[styles.link, { color: tema.textoMudo }]} onPress={() => definirFoto(null)}>
                Remover
              </Text>
            )}
          </View>
        </Surgir>

        <Secao titulo="Nome">
          <Campo
            rotulo="Nome"
            icone="user"
            valor={nome}
            onChangeText={(texto) => {
              setNome(texto);
              atualizar({ nome: texto });
            }}
            maxLength={24}
            autoCapitalize="words"
          />
        </Secao>

        <Secao titulo="Tema">
          <Segmentado opcoes={TEMAS} valor={prefs.tema} onChange={(v) => atualizar({ tema: v })} />
        </Secao>

        <Secao titulo="Cor de destaque">
          <View style={styles.cores}>
            {DESTAQUES.map((d) => {
              const ativo = prefs.cor === d.id;
              return (
                <Pressionavel
                  key={d.id}
                  onPress={() => atualizar({ cor: d.id })}
                  accessibilityRole="button"
                  accessibilityLabel={`Cor ${d.nome}`}
                >
                  <View style={[styles.anel, { borderColor: ativo ? d.a1 : 'transparent' }]}>
                    <LinearGradient colors={[d.a1, d.a2]} style={styles.cor}>
                      {ativo && <Feather name="check" size={16} color="#FFFFFF" />}
                    </LinearGradient>
                  </View>
                </Pressionavel>
              );
            })}
          </View>
        </Secao>

        <Secao titulo="Estilo das superfícies">
          <Segmentado opcoes={ESTILOS} valor={prefs.estilo} onChange={(v) => atualizar({ estilo: v })} />
          {prefs.estilo === 'vidro' && (
            <Surgir distancia={-8} duracao={300}>
              <View style={styles.intensidade}>
                <Text style={[styles.linhaTexto, { color: tema.textoSuave }]}>Intensidade do vidro</Text>
                <Text style={[styles.linhaTexto, { color: tema.texto }]}>{prefs.intensidade}%</Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={100}
                step={1}
                value={prefs.intensidade}
                onValueChange={(v) => atualizar({ intensidade: Math.round(v) })}
                minimumTrackTintColor={tema.a1}
                maximumTrackTintColor={tema.borda}
                thumbTintColor={tema.a1}
              />
            </Surgir>
          )}
        </Secao>

        <Secao titulo="Fundo animado">
          <View style={styles.grade}>
            {FUNDOS.map((f) => {
              const ativo = prefs.fundo === f.valor;
              return (
                <Pressionavel
                  key={f.valor}
                  onPress={() => atualizar({ fundo: f.valor })}
                  accessibilityRole="button"
                  style={styles.celula}
                >
                  <Superficie raio={16} style={[styles.opcaoFundo, ativo ? { borderColor: tema.a1 } : null]}>
                    <Feather name={f.icone} size={20} color={ativo ? tema.destaque : tema.textoMudo} />
                    <Text style={[styles.opcaoTexto, { color: ativo ? tema.texto : tema.textoSuave }]}>
                      {f.rotulo}
                    </Text>
                  </Superficie>
                </Pressionavel>
              );
            })}
          </View>
        </Secao>

        <Secao titulo="Preferências">
          <LinhaSwitch
            rotulo="Vibração ao tocar"
            valor={prefs.vibracao}
            onChange={(v) => {
              alterarVibracao(v);
              if (v) vibrar.leve();
            }}
          />
          <View style={styles.entre} />
          <LinhaSwitch
            rotulo="Reduzir animações"
            valor={prefs.reduzir}
            onChange={(v) => atualizar({ reduzir: v })}
          />
        </Secao>

        <View style={styles.acoes}>
          <Botao
            titulo="Restaurar padrão"
            icone="refresh-cw"
            variante="fantasma"
            onPress={() => {
              restaurar();
              setNome(usuario?.nome || '');
            }}
          />
          <Botao titulo="Sair da conta" icone="log-out" variante="perigo" onPress={confirmarSaida} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  conteudo: { paddingHorizontal: PAGINA, paddingTop: 8 },
  foto: { alignItems: 'center', marginBottom: 8 },
  camera: { position: 'absolute', right: -4, bottom: -4 },
  cameraBotao: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  email: { fontSize: 14, marginTop: 12 },
  links: { flexDirection: 'row', gap: 20, marginTop: 10 },
  link: { fontSize: 14, fontWeight: '700' },
  secao: { marginTop: 24 },
  secaoTitulo: { fontSize: 13, fontWeight: '700', marginBottom: 10 },
  cores: { flexDirection: 'row', justifyContent: 'space-between' },
  anel: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, padding: 3 },
  cor: { flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  intensidade: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  slider: { height: 40, marginTop: 4 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  celula: { width: '48%' },
  opcaoFundo: { height: 72, alignItems: 'center', justifyContent: 'center', gap: 6 },
  opcaoTexto: { fontSize: 13, fontWeight: '700' },
  linhaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  linhaTexto: { fontSize: 15, fontWeight: '600' },
  entre: { height: 10 },
  acoes: { marginTop: 28, gap: 12 },
});