import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  FlatList, Alert, Modal, KeyboardAvoidingView, Platform,
  ScrollView, Animated
} from 'react-native';
import {
  Banco, createTable, insertUsuario, selectUsuarios,
  deleteUsuario, updateUsuario
} from './Banco/Config';
import { useEffect, useState, useRef } from 'react';

const C = {
  bg:      '#FFF0F6',
  card:    '#FFFFFF',
  primary: '#FF6EB4',
  second:  '#C084FC',
  accent:  '#FB923C',
  danger:  '#F87171',
  success: '#34D399',
  text:    '#3B1F2B',
  muted:   '#A78BA0',
  border:  '#F0C4DE',
  input:   '#FDF2F8',
};

export default function App() {
  const [db, setDb]               = useState(null);
  const [usuarios, setUsuarios]   = useState([]);
  const [nome, setNome]           = useState('');
  const [email, setEmail]         = useState('');
  const [modalVisible, setModal]  = useState(false);
  const [editando, setEditando]   = useState(null); 
  const fadeAnim = useRef(new Animated.Value(0)).current;

 
  useEffect(() => {
    async function init() {
      console.log(' ===== INICIALIZANDO BANCO =====');
      const database = await Banco();
      await createTable(database);
      setDb(database);
      await carregarUsuarios(database);
      console.log('✅ Banco pronto!');
    }
    init();
  }, []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1, duration: 600, useNativeDriver: true
    }).start();
  }, [usuarios]);


  async function carregarUsuarios(database = db) {
    console.log('\n📋 ===== SELECT ALL USUARIOS =====');
    const lista = await selectUsuarios(database);
    console.log('Resultado:', JSON.stringify(lista, null, 2));
    setUsuarios(lista || []);
  }

  async function salvar() {
    if (!nome.trim() || !email.trim()) {
      Alert.alert(' Tente novamente!', 'Preencha nome e e-mail?💕');
      return;
    }

    if (editando) {
      // UPDATE
      console.log('\n  ===== UPDATE USUARIO =====');
      console.log(`ID: ${editando.ID_US} | Nome: ${nome} | Email: ${email}`);
      await updateUsuario(db, editando.ID_US, nome, email);
      console.log('✅ UPDATE concluído!');
    } else {
      // INSERT
      console.log('\n ===== INSERT USUARIO =====');
      console.log(`Nome: ${nome} | Email: ${email}`);
      await insertUsuario(db, nome, email);
      console.log('✅ INSERT concluído!');
    }

    fecharModal();
    await carregarUsuarios();
  }

  async function excluir(usuario) {
    Alert.alert(
      '🗑️ Excluir',
      `Quer mesmo apagar ${usuario.NOME_US}? `,
      [
        { text: 'Cancela', style: 'cancel' },
        {
          text: 'Apagar', style: 'destructive',
          onPress: async () => {
            console.log('\n🗑️  ===== DELETE USUARIO =====');
            console.log(`ID: ${usuario.ID_US} | Nome: ${usuario.NOME_US}`);
            await deleteUsuario(db, usuario.ID_US);
            console.log('✅ DELETE concluído!');
            await carregarUsuarios();
          }
        }
      ]
    );
  }

  function abrirEdicao(usuario) {
    console.log('\n  ===== ABRIR EDIÇÃO =====');
    console.log('Usuário:', JSON.stringify(usuario));
    setEditando(usuario);
    setNome(usuario.NOME_US);
    setEmail(usuario.EMAIL_US);
    setModal(true);
  }

  function abrirNovo() {
    setEditando(null);
    setNome('');
    setEmail('');
    setModal(true);
  }

  function fecharModal() {
    setModal(false);
    setEditando(null);
    setNome('');
    setEmail('');
  }

  const renderItem = ({ item, index }) => {
    const initials = item.NOME_US.trim().split(' ')
      .map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const avatarColors = ['#FF6EB4','#C084FC','#FB923C','#34D399','#60A5FA'];
    const avatarBg = avatarColors[item.ID_US % avatarColors.length];

    return (
      <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{
        translateY: fadeAnim.interpolate({ inputRange:[0,1], outputRange:[20,0] })
      }]}]}>
        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {/* Info */}
        <View style={styles.cardInfo}>
          <Text style={styles.cardNome}>{item.NOME_US}</Text>
          <Text style={styles.cardEmail}>{item.EMAIL_US}</Text>
          <Text style={styles.cardId}>ID #{item.ID_US}</Text>
        </View>

        {/* Ações */}
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.btnIcon, { backgroundColor: '#EDE9FE' }]}
            onPress={() => abrirEdicao(item)}
          >
            <Text style={{ fontSize: 16 }}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btnIcon, { backgroundColor: '#FEE2E2' }]}
            onPress={() => excluir(item)}
          >
            <Text style={{ fontSize: 16 }}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerEmoji}></Text>
        <Text style={styles.headerTitle}>Cadastro de Usuários</Text>
        <Text style={styles.headerSub}>{usuarios.length} usuário{usuarios.length !== 1 ? 's' : ''} cadastrado{usuarios.length !== 1 ? 's' : ''}</Text>
      </View>

      {/* Lista */}
      <FlatList
        data={usuarios}
        keyExtractor={item => String(item.ID_US)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌷</Text>
            <Text style={styles.emptyText}>Nenhum usuário ainda!</Text>
            <Text style={styles.emptyHint}>Clique no botão abaixo para adicionar</Text>
          </View>
        }
      />

      {/* Botão adicionar */}
      <TouchableOpacity style={styles.fab} onPress={abrirNovo} activeOpacity={0.85}>
        <Text style={styles.fabText}>＋ Novo Usuário</Text>
      </TouchableOpacity>

      {/* Modal de cadastro / edição */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={fecharModal}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%', alignItems: 'center' }}
          >
            <View style={styles.modalCard}>

              {/* Handle bar */}
              <View style={styles.handle} />

              <Text style={styles.modalTitle}>
                {editando ? '✏️ Editar Usuário' : 'Novo Usuário'}
              </Text>

              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Como se chama?"
                placeholderTextColor={C.muted}
                value={nome}
                onChangeText={setNome}
              />

              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="email@exemplo.com"
                placeholderTextColor={C.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {/* Botões */}
              <TouchableOpacity style={styles.btnSalvar} onPress={salvar} activeOpacity={0.85}>
                <Text style={styles.btnSalvarText}>
                  {editando ? '💾 Salvar Alterações' : 'Cadastrar'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnCancelar} onPress={fecharModal}>
                <Text style={styles.btnCancelarText}>Cancelar</Text>
              </TouchableOpacity>

            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // Header
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    backgroundColor: C.card,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 36,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: C.text,
    letterSpacing: 0.3,
  },
  headerSub: {
    marginTop: 4,
    fontSize: 13,
    color: C.muted,
    fontWeight: '500',
  },

  // Lista
  list: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },

  // Card
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#C084FC',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  cardInfo: {
    flex: 1,
  },
  cardNome: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text,
  },
  cardEmail: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  cardId: {
    fontSize: 10,
    color: C.border,
    marginTop: 3,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  btnIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty state
  empty: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: C.text,
  },
  emptyHint: {
    fontSize: 13,
    color: C.muted,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 40,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    backgroundColor: C.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  fabText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.5,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(59,31,43,0.3)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    backgroundColor: C.card,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 28,
    paddingBottom: 40,
    paddingTop: 16,
  },
  handle: {
    width: 48,
    height: 5,
    backgroundColor: C.border,
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: C.muted,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: C.input,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 15,
    color: C.text,
    marginBottom: 16,
  },

  // Botões do modal
  btnSalvar: {
    backgroundColor: C.primary,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  btnSalvarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  btnCancelar: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  btnCancelarText: {
    color: C.muted,
    fontWeight: '600',
    fontSize: 14,
  },
});
