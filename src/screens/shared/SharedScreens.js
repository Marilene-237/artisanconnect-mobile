import React, { useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ScrollView, TextInput, Alert, RefreshControl, Switch, Image,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import { useAuth } from '../../context/AuthContext'
import { Card, Btn, Empty, Stars, Divider, Avatar } from '../../components/UI'
import { C, F, S } from '../../utils/theme'
import api, { mediaUrl } from '../../api/axios'

// ── Notifications ─────────────────────────────────────────────────
const NOTIF_CONFIG = {
  message_sent:      { icon: '💬', color: C.blueLight,   txt: C.blue   },
  nouvelle_demande:  { icon: '📋', color: C.amberLight,  txt: C.amber  },
  devis_propose:     { icon: '📄', color: C.goldLight,   txt: C.gold   },
  devis_accepte:     { icon: '✅', color: C.greenLight,  txt: C.green  },
  devis_refuse:      { icon: '❌', color: C.redLight,    txt: C.red    },
  new_review:        { icon: '⭐', color: C.amberLight,  txt: C.amber  },
  account_activated: { icon: '🎉', color: C.greenLight,  txt: C.green  },
  travail_termine:   { icon: '🏁', color: C.blueLight,   txt: C.blue   },
  litige_ouvert:     { icon: '⚖️', color: C.redLight,    txt: C.red    },
  paiement_recu:     { icon: '💰', color: C.greenLight,  txt: C.green  },
  info:              { icon: '🔔', color: C.grayLight,   txt: C.gray   },
}

function getNavTarget(action) {
  const map = {
    message_sent:    'Messages',
    nouvelle_demande:'DemandesArtisan',
    devis_propose:   'Demandes',
    devis_accepte:   'MesDevis',
    devis_refuse:    'MesDevis',
    travail_termine: 'Demandes',
    new_review:      'Profile',
    paiement_recu:   'MesDevis',
    litige_ouvert:   'Litiges',
  }
  return map[action]
}

export function NotificationsScreen({ navigation }) {
  const qc = useQueryClient()
  const { data: data_ = { notifications: [], unread_count: 0 }, isFetching, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn:  () => api.get('/notifications').then(r => r.data),
    refetchInterval: 10000,
  })

  const markRead = useMutation({
    mutationFn: id => api.put(`/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })
  const markAll = useMutation({
    mutationFn: () => api.put('/notifications/mark-all-read'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const handlePress = (n) => {
    if (!n.is_read) markRead.mutate(n.id)
    const screen = getNavTarget(n.action)
    if (screen) navigation.navigate(screen)
  }

  return (
    <View style={ns.container}>
      <View style={ns.header}>
        <Text style={ns.title}>Notifications</Text>
        {data_.unread_count > 0 && (
          <TouchableOpacity onPress={() => markAll.mutate()}>
            <Text style={ns.markAllTxt}>Tout marquer lu</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={data_.notifications}
        keyExtractor={n => String(n.id)}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}
        ListEmptyComponent={<Empty icon="🔔" title="Aucune notification"/>}
        renderItem={({ item: n }) => {
          const cfg = NOTIF_CONFIG[n.action] || NOTIF_CONFIG.info
          return (
            <TouchableOpacity
              style={[ns.item, !n.is_read && ns.itemUnread]}
              onPress={() => handlePress(n)} activeOpacity={0.7}>
              <View style={[ns.iconBox, { backgroundColor: cfg.color }]}>
                <Text style={ns.iconTxt}>{cfg.icon}</Text>
              </View>
              <View style={ns.itemContent}>
                <Text style={[ns.itemMsg, !n.is_read && ns.itemMsgBold]}>{n.message}</Text>
                <Text style={ns.itemDate}>
                  {new Date(n.created_at).toLocaleDateString('fr-FR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
                </Text>
              </View>
              {!n.is_read && <View style={ns.dot}/>}
            </TouchableOpacity>
          )
        }}
      />
    </View>
  )
}

const ns = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  title: { fontSize: F.xl, fontWeight: '800', color: C.black },
  markAllTxt: { fontSize: F.sm, color: C.gold, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', gap: 12, backgroundColor: C.white },
  itemUnread: { backgroundColor: '#FEFDF7' },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconTxt: { fontSize: 20 },
  itemContent: { flex: 1 },
  itemMsg: { fontSize: F.sm, color: C.black, lineHeight: 20 },
  itemMsgBold: { fontWeight: '600' },
  itemDate: { fontSize: 10, color: C.gray, marginTop: 3 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.gold },
})

// ── Profil ────────────────────────────────────────────────────────
export function ProfileScreen({ navigation }) {
  const { user, logout, chargerUser } = useAuth()
  const qc = useQueryClient()
  const [form, setForm] = useState({ nom: user?.nom || '', telephone: user?.telephone || '', ville: user?.ville || '', metier: user?.metier || '' })
  const [loading, setLoading] = useState(false)

  const updateMut = useMutation({
    mutationFn: d => api.put('/auth/me', d),
    onSuccess: () => { chargerUser(); Alert.alert('✅', 'Profil mis à jour !') },
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const deleteAccMut = useMutation({
    mutationFn: () => api.delete('/auth/users/me'),
    onSuccess: () => logout(),
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') return
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 })
    if (!result.canceled) {
      const fd = new FormData()
      fd.append('file', { uri: result.assets[0].uri, type: 'image/jpeg', name: 'photo.jpg' })
      try {
        await api.post('/auth/me/photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        chargerUser()
        Alert.alert('✅', 'Photo mise à jour !')
      } catch {}
    }
  }

  return (
    <ScrollView style={ps.container} contentContainerStyle={ps.content}>
      {/* Header profil */}
      <View style={ps.profileHeader}>
        <TouchableOpacity onPress={pickPhoto} style={ps.avatarWrap}>
          <Avatar nom={user?.nom} photo={user?.photo ? mediaUrl(user.photo) : null} size={80}/>
          <View style={ps.cameraIcon}><Text>📷</Text></View>
        </TouchableOpacity>
        <Text style={ps.profileNom}>{user?.nom}</Text>
        <View style={ps.roleBadge}>
          <Text style={ps.roleBadgeTxt}>
            {user?.role === 'artisan' ? `🔧 ${user?.metier || 'Artisan'}` : user?.role === 'admin' ? '⚙️ Administrateur' : '🏠 Particulier'}
          </Text>
        </View>
        {user?.role === 'artisan' && (
          <View style={[ps.statusBadge, { backgroundColor: user?.est_actif ? C.greenLight : C.redLight }]}>
            <Text style={{ color: user?.est_actif ? C.green : C.red, fontSize: F.xs, fontWeight: '700' }}>
              {user?.est_actif ? '✅ Compte actif' : '⏳ En attente d\'activation'}
            </Text>
          </View>
        )}
      </View>

      {/* Formulaire */}
      <Card>
        <Text style={ps.sectionTitle}>Mes informations</Text>
        {[
          { key: 'nom',       label: 'Nom complet',   icon: '👤', kb: 'default' },
          { key: 'telephone', label: 'Téléphone',      icon: '📱', kb: 'phone-pad' },
          { key: 'ville',     label: 'Ville',          icon: '📍', kb: 'default' },
        ].map(f => (
          <View key={f.key} style={ps.field}>
            <Text style={ps.fieldLbl}>{f.label}</Text>
            <View style={ps.inputRow}>
              <Text style={ps.ico}>{f.icon}</Text>
              <TextInput
                style={ps.inp}
                value={form[f.key]}
                onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                keyboardType={f.kb}
                placeholderTextColor={C.gray}
              />
            </View>
          </View>
        ))}
        {user?.role === 'artisan' && (
          <View style={ps.field}>
            <Text style={ps.fieldLbl}>Métier</Text>
            <View style={ps.inputRow}>
              <Text style={ps.ico}>🔨</Text>
              <TextInput style={ps.inp} value={form.metier} onChangeText={v => setForm(p => ({ ...p, metier: v }))} placeholderTextColor={C.gray}/>
            </View>
          </View>
        )}
        <Btn title="💾 Enregistrer" onPress={() => updateMut.mutate(form)} loading={updateMut.isPending} style={{ marginTop: 8 }}/>
      </Card>

      {/* Déconnexion */}
      <Btn title="Se déconnecter" onPress={() => Alert.alert('Déconnexion', 'Confirmer ?', [{ text: 'Annuler', style: 'cancel' }, { text: 'Déconnecter', onPress: logout }])} variant="secondary" style={{ marginBottom: 12 }}/>

      {/* Zone danger */}
      <Card style={ps.dangerCard}>
        <Text style={ps.dangerTitle}>⚠️ Zone de danger</Text>
        <Text style={ps.dangerDesc}>La suppression de votre compte est irréversible. Toutes vos données seront perdues.</Text>
        <TouchableOpacity
          style={ps.deleteBtn}
          onPress={() => Alert.alert('Supprimer le compte', 'Cette action est irréversible. Êtes-vous sûr ?', [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', style: 'destructive', onPress: () => deleteAccMut.mutate() },
          ])}>
          <Text style={ps.deleteBtnTxt}>🗑️ Supprimer mon compte</Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  )
}

const ps = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 40 },
  profileHeader: { alignItems: 'center', backgroundColor: C.white, borderRadius: 16, padding: 24, marginBottom: 16, ...S.shadow },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  cameraIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: C.gold, borderRadius: 14, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  profileNom: { fontSize: F.xl, fontWeight: '800', color: C.black },
  roleBadge: { backgroundColor: C.goldLight, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, marginTop: 8 },
  roleBadgeTxt: { fontSize: F.sm, color: C.goldDark, fontWeight: '700' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, marginTop: 6 },
  sectionTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, marginBottom: 16 },
  field: { marginBottom: 14 },
  fieldLbl: { fontSize: F.sm, fontWeight: '600', color: C.black, marginBottom: 7 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12, paddingHorizontal: 12 },
  ico: { fontSize: 15, marginRight: 8 },
  inp: { flex: 1, paddingVertical: 12, fontSize: F.base, color: C.black },
  dangerCard: { borderWidth: 1.5, borderColor: C.red, backgroundColor: C.redLight },
  dangerTitle: { fontSize: F.base, fontWeight: '700', color: C.red, marginBottom: 6 },
  dangerDesc: { fontSize: F.xs, color: C.red, lineHeight: 18, marginBottom: 12 },
  deleteBtn: { borderWidth: 1.5, borderColor: C.red, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  deleteBtnTxt: { color: C.red, fontWeight: '700', fontSize: F.sm },
})

// ── Satisfaction ──────────────────────────────────────────────────
export function SatisfactionScreen({ route, navigation }) {
  const { devisId, artisanId } = route.params
  const [etape,        setEtape]        = useState('choix')
  const [satisfaction, setSatisfaction] = useState('')
  const [note,         setNote]         = useState(0)
  const [commentaire,  setCommentaire]  = useState('')
  const [raison,       setRaison]       = useState('')

  const noterMut = useMutation({
    mutationFn: () => api.post('/avis', { artisan_id: artisanId, devis_id: Number(devisId), note, satisfaction, commentaire: commentaire || null }),
    onSuccess: () => satisfaction === 'insatisfait' ? setEtape('litige') : setEtape('done'),
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const litigeMut = useMutation({
    mutationFn: () => api.post('/litiges', { devis_id: Number(devisId), raison }),
    onSuccess: res => {
      Alert.alert('⚖️ Litige ouvert', 'L\'administrateur va arbitrer votre désaccord. Vous serez notifié.')
      navigation.goBack()
    },
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur création litige'),
  })

  if (etape === 'choix') return (
    <ScrollView contentContainerStyle={sat.container}>
      <Text style={sat.big}>🏠</Text>
      <Text style={sat.title}>Travail terminé !</Text>
      <Text style={sat.sub}>L'artisan a déclaré le travail terminé. Êtes-vous satisfait ?</Text>
      <View style={sat.choixRow}>
        <TouchableOpacity style={[sat.choixCard, { borderColor: C.green }]} onPress={() => { setSatisfaction('satisfait'); setEtape('noter') }}>
          <Text style={{ fontSize: 48 }}>😊</Text>
          <Text style={[sat.choixLbl, { color: C.green }]}>Satisfait</Text>
          <Text style={sat.choixDesc}>Travail bien fait</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[sat.choixCard, { borderColor: C.red }]} onPress={() => { setSatisfaction('insatisfait'); setEtape('noter') }}>
          <Text style={{ fontSize: 48 }}>😞</Text>
          <Text style={[sat.choixLbl, { color: C.red }]}>Insatisfait</Text>
          <Text style={sat.choixDesc}>Il y a un problème</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )

  if (etape === 'noter') return (
    <ScrollView contentContainerStyle={sat.container}>
      <Text style={sat.title}>Notez le travail</Text>
      <Text style={sat.sub}>Votre note sera visible par tous les utilisateurs</Text>
      <Stars note={note} size={44} onPress={setNote}/>
      <Text style={sat.noteLabel}>
        {['','😡 Très mauvais','😕 Mauvais','😐 Moyen','😊 Bien','🤩 Excellent !'][note] || 'Sélectionnez une note'}
      </Text>
      <Text style={sat.fieldLbl}>Commentaire {satisfaction === 'insatisfait' ? '(recommandé)' : '(optionnel)'}</Text>
      <TextInput style={sat.textArea} value={commentaire} onChangeText={setCommentaire} placeholder="Décrivez votre expérience…" multiline numberOfLines={3} placeholderTextColor={C.gray}/>
      <Btn title="Valider ma note" onPress={() => { if (note === 0) { Alert.alert('Note requise'); return }; noterMut.mutate() }} loading={noterMut.isPending} style={{ marginTop: 16 }}/>
      <Btn title="Retour" onPress={() => setEtape('choix')} variant="secondary" style={{ marginTop: 8 }}/>
    </ScrollView>
  )

  if (etape === 'litige') return (
    <ScrollView contentContainerStyle={sat.container}>
      <Text style={{ fontSize: 52, textAlign: 'center', marginBottom: 8 }}>⚖️</Text>
      <Text style={sat.title}>Ouvrir un litige</Text>
      <Text style={sat.sub}>Un administrateur va arbitrer votre désaccord avec l'artisan</Text>
      <View style={sat.infoBox}>
        <Text style={sat.infoTxt}>ℹ️ Le litige sera visible uniquement par vous, l'artisan et l'administrateur.</Text>
      </View>
      <Text style={sat.fieldLbl}>Décrivez votre problème *</Text>
      <TextInput style={[sat.textArea, { height: 100 }]} value={raison} onChangeText={setRaison} placeholder="Ex: L'artisan n'a pas réparé correctement, le problème persiste…" multiline placeholderTextColor={C.gray}/>
      <Btn title="⚖️ Ouvrir le litige" onPress={() => { if (!raison.trim()) { Alert.alert('Description requise'); return }; litigeMut.mutate() }} loading={litigeMut.isPending} style={{ marginTop: 16, backgroundColor: C.red }}/>
      <Btn title="Ignorer et terminer" onPress={() => setEtape('done')} variant="secondary" style={{ marginTop: 8 }}/>
    </ScrollView>
  )

  return (
    <View style={[sat.container, { flex: 1, justifyContent: 'center' }]}>
      <Text style={{ fontSize: 72, textAlign: 'center' }}>{satisfaction === 'satisfait' ? '🎉' : '👍'}</Text>
      <Text style={sat.title}>{satisfaction === 'satisfait' ? 'Merci pour votre avis !' : 'Avis enregistré'}</Text>
      <Text style={sat.sub}>{satisfaction === 'satisfait' ? 'Votre note aide d\'autres particuliers à choisir le bon artisan.' : 'Votre avis a bien été pris en compte.'}</Text>
      <Btn title="Retour à l'accueil" onPress={() => navigation.navigate('Home')} style={{ marginTop: 24 }}/>
    </View>
  )
}

const sat = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: C.white, alignItems: 'center' },
  big: { fontSize: 64, marginBottom: 8 },
  title: { fontSize: F.xl, fontWeight: '800', color: C.black, textAlign: 'center', marginBottom: 6 },
  sub: { fontSize: F.sm, color: C.gray, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  choixRow: { flexDirection: 'row', gap: 14, width: '100%' },
  choixCard: { flex: 1, borderWidth: 2.5, borderRadius: 16, padding: 20, alignItems: 'center' },
  choixLbl: { fontSize: F.lg, fontWeight: '800', marginTop: 8 },
  choixDesc: { fontSize: F.xs, color: C.gray, textAlign: 'center', marginTop: 4 },
  noteLabel: { textAlign: 'center', color: C.gray, marginVertical: 12, fontSize: F.base },
  fieldLbl: { fontSize: F.sm, fontWeight: '600', color: C.black, marginBottom: 7, alignSelf: 'flex-start', width: '100%' },
  textArea: { borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12, padding: 12, fontSize: F.sm, color: C.black, textAlignVertical: 'top', minHeight: 80, width: '100%' },
  infoBox: { backgroundColor: C.amberLight, borderRadius: 12, padding: 12, marginBottom: 16, width: '100%' },
  infoTxt: { fontSize: F.xs, color: C.amber, lineHeight: 18 },
})
