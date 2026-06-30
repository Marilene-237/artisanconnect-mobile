import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Image,
  RefreshControl, Alert,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import { useAuth } from '../../context/AuthContext'
import { Avatar, Empty } from '../../components/UI'
import { C, F, S } from '../../utils/theme'
import api, { mediaUrl } from '../../api/axios'

function fmtHeure(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

function fmtDate(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

// ── Liste conversations ───────────────────────────────────────────
export function MessagesListScreen({ navigation }) {
  const { user } = useAuth()

  const { data: messages = [], isFetching, refetch } = useQuery({
    queryKey: ['messages'],
    queryFn:  () => api.get('/messages/').then(r => r.data),
    refetchInterval: 5000,
  })

  const contacts = React.useMemo(() => {
    const map = new Map()
    messages.forEach(m => {
      const otherId   = m.expediteur_id === user?.id ? m.destinataire_id : m.expediteur_id
      const otherName = m.expediteur_id === user?.id ? m.destinataire    : m.expediteur
      if (!map.has(otherId)) {
        const unread = messages.filter(x => x.expediteur_id === otherId && x.destinataire_id === user?.id && !x.lu).length
        const last   = messages.filter(x => (x.expediteur_id === otherId && x.destinataire_id === user?.id) || (x.expediteur_id === user?.id && x.destinataire_id === otherId)).at(-1)
        map.set(otherId, { id: otherId, nom: otherName, unread, last })
      }
    })
    return [...map.values()].sort((a, b) => new Date(b.last?.date_envoi) - new Date(a.last?.date_envoi))
  }, [messages, user?.id])

  return (
    <View style={s.container}>
      <View style={s.listHeader}>
        <Text style={s.listTitle}>Messages</Text>
        {contacts.some(c => c.unread > 0) && (
          <View style={s.unreadTotal}>
            <Text style={s.unreadTotalTxt}>{contacts.reduce((a,c) => a + c.unread, 0)} non lus</Text>
          </View>
        )}
      </View>
      <FlatList
        data={contacts}
        keyExtractor={c => String(c.id)}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}
        ListEmptyComponent={<Empty icon="💬" title="Aucune conversation" sub="Contactez un artisan depuis sa page profil"/>}
        renderItem={({ item: c }) => (
          <TouchableOpacity
            style={[s.contactItem, c.unread > 0 && s.contactItemUnread]}
            onPress={() => navigation.navigate('Conversation', { userId: c.id, nom: c.nom })}
            activeOpacity={0.7}>
            <View style={{ position: 'relative' }}>
              <Avatar nom={c.nom} size={50}/>
              <View style={s.onlineDot}/>
            </View>
            <View style={s.contactInfo}>
              <Text style={[s.contactNom, c.unread > 0 && s.contactNomBold]}>{c.nom}</Text>
              <Text style={[s.contactLast, c.unread > 0 && s.contactLastBold]} numberOfLines={1}>
                {c.last?.type_message === 'image' ? '📷 Photo'
                : c.last?.type_message === 'audio' ? '🎤 Message vocal'
                : c.last?.type_message === 'video' ? '🎥 Vidéo'
                : c.last?.contenu || 'Démarrer la conversation'}
              </Text>
            </View>
            <View style={s.contactRight}>
              {c.last && <Text style={s.contactTime}>{fmtHeure(c.last.date_envoi)}</Text>}
              {c.unread > 0 && (
                <View style={s.unreadBadge}>
                  <Text style={s.unreadBadgeTxt}>{c.unread}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  )
}

// ── Conversation ──────────────────────────────────────────────────
export function ConversationScreen({ route, navigation }) {
  const { userId, nom } = route.params
  const { user } = useAuth()
  const qc = useQueryClient()
  const listRef = useRef(null)
  const [texte, setTexte] = useState('')
  const [confirmDel, setConfirmDel] = useState(null)

  useEffect(() => {
    navigation.setOptions({
      title: nom,
      headerStyle: { backgroundColor: C.white },
      headerTintColor: C.black,
    })
  }, [nom])

  const { data: messages = [] } = useQuery({
    queryKey: ['messages'],
    queryFn:  () => api.get('/messages/').then(r => r.data),
    refetchInterval: 4000,
  })

  const visibles = messages.filter(m =>
    (m.expediteur_id === userId && m.destinataire_id === user?.id) ||
    (m.expediteur_id === user?.id && m.destinataire_id === userId)
  )

  useEffect(() => {
    if (visibles.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 300)
    }
  }, [visibles.length])

  const sendMut = useMutation({
    mutationFn: d => api.post('/messages/', d),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['messages'] }); setTexte('') },
    onError:    err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur envoi'),
  })

  const deleteMut = useMutation({
    mutationFn: id => api.delete(`/messages/${id}`),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['messages'] }); setConfirmDel(null) },
  })

  const sendMedia = useMutation({
    mutationFn: async (file) => {
      const fd = new FormData()
      fd.append('destinataire_id', String(userId))
      fd.append('type_message', 'image')
      fd.append('duration_sec', '0')
      fd.append('file', { uri: file.uri, type: 'image/jpeg', name: 'photo.jpg' })
      return api.post('/messages/media', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] }),
  })

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') { Alert.alert('Permission refusée', 'Autorisez l\'accès à la galerie dans les paramètres'); return }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 })
    if (!result.canceled) sendMedia.mutate(result.assets[0])
  }

  const handleSend = () => {
    const txt = texte.trim()
    if (!txt || sendMut.isPending) return
    sendMut.mutate({ destinataire_id: userId, contenu: txt })
  }

  const renderMsg = ({ item: m }) => {
    const isMe    = m.expediteur_id === user?.id
    const isImage = m.type_message === 'image' && m.media_url
    const isText  = !m.type_message || m.type_message === 'text'

    return (
      <TouchableOpacity
        onLongPress={() => isMe && setConfirmDel(m.id)}
        activeOpacity={0.8}
        style={[s.msgRow, isMe && s.msgRowMe]}>
        {!isMe && <Avatar nom={m.expediteur} size={28}/>}
        <View style={[s.bubble, isMe ? s.bubbleMe : s.bubbleThem]}>
          {isImage && (
            <Image source={{ uri: mediaUrl(m.media_url) }} style={s.msgImg} resizeMode="cover"/>
          )}
          {isText && m.contenu && (
            <Text style={[s.msgTxt, isMe && s.msgTxtMe]}>{m.contenu}</Text>
          )}
          <View style={s.msgMeta}>
            <Text style={[s.msgTime, isMe && s.msgTimeMe]}>{fmtHeure(m.date_envoi)}</Text>
            {isMe && <Text style={[s.msgRead, m.lu && s.msgReadDone]}>{m.lu ? '✓✓' : '✓'}</Text>}
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <KeyboardAvoidingView
      style={s.convContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={visibles}
        keyExtractor={m => String(m.id)}
        renderItem={renderMsg}
        contentContainerStyle={s.msgList}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={s.emptyConv}>
            <Text style={s.emptyConvTxt}>Démarrez la conversation avec {nom}</Text>
          </View>
        }
      />

      {/* Barre saisie */}
      <View style={s.inputBar}>
        <TouchableOpacity onPress={pickImage} style={s.mediaBtn}>
          <Text style={{ fontSize: 22 }}>📷</Text>
        </TouchableOpacity>
        <TextInput
          style={s.convInput}
          value={texte}
          onChangeText={setTexte}
          placeholder="Tapez un message…"
          placeholderTextColor={C.gray}
          multiline
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!texte.trim() || sendMut.isPending}
          style={[s.sendBtn, (!texte.trim() || sendMut.isPending) && s.sendBtnDis]}>
          <Text style={s.sendIco}>➤</Text>
        </TouchableOpacity>
      </View>

      {/* Modal confirmation suppression */}
      {confirmDel && (
        <View style={s.overlay}>
          <View style={s.confirmBox}>
            <Text style={{ fontSize: 32, textAlign: 'center', marginBottom: 8 }}>🗑️</Text>
            <Text style={s.confirmTitle}>Supprimer ce message ?</Text>
            <Text style={s.confirmSub}>Action irréversible</Text>
            <View style={s.confirmBtns}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setConfirmDel(null)}>
                <Text style={s.cancelTxt}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.deleteBtn} onPress={() => deleteMut.mutate(confirmDel)}>
                <Text style={s.deleteTxt}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.white },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  listTitle: { fontSize: F.xl, fontWeight: '800', color: C.black },
  unreadTotal: { backgroundColor: C.gold, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  unreadTotalTxt: { color: C.white, fontSize: F.xs, fontWeight: '700' },

  contactItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', gap: 12 },
  contactItemUnread: { backgroundColor: '#FEFDF7' },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: C.green, borderWidth: 2, borderColor: C.white },
  contactInfo: { flex: 1 },
  contactNom: { fontSize: F.base, color: C.black, fontWeight: '500' },
  contactNomBold: { fontWeight: '700' },
  contactLast: { fontSize: F.xs, color: C.gray, marginTop: 2 },
  contactLastBold: { fontWeight: '600', color: C.black },
  contactRight: { alignItems: 'flex-end', gap: 4 },
  contactTime: { fontSize: 10, color: C.gray },
  unreadBadge: { backgroundColor: C.gold, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  unreadBadgeTxt: { color: C.white, fontSize: 10, fontWeight: '700' },

  convContainer: { flex: 1, backgroundColor: '#F0F2F5' },
  msgList: { padding: 12, paddingBottom: 8 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 6 },
  msgRowMe: { flexDirection: 'row-reverse' },
  bubble: { maxWidth: '72%', borderRadius: 18, overflow: 'hidden', ...S.shadow },
  bubbleMe: { backgroundColor: C.gold, borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: C.white, borderBottomLeftRadius: 4 },
  msgTxt: { fontSize: F.sm, color: C.black, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 4, lineHeight: 20 },
  msgTxtMe: { color: C.white },
  msgImg: { width: 200, height: 200 },
  msgMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingBottom: 6, justifyContent: 'flex-end' },
  msgTime: { fontSize: 9, color: C.gray },
  msgTimeMe: { color: 'rgba(255,255,255,0.7)' },
  msgRead: { fontSize: 10, color: 'rgba(255,255,255,0.5)' },
  msgReadDone: { color: C.blueLight },

  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: 10, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.grayBorder, gap: 8 },
  mediaBtn: { padding: 8, justifyContent: 'center' },
  convInput: { flex: 1, backgroundColor: C.grayLight, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: F.sm, maxHeight: 100, color: C.black },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  sendBtnDis: { backgroundColor: C.grayBorder },
  sendIco: { color: C.white, fontSize: 16 },

  emptyConv: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, marginTop: 80 },
  emptyConvTxt: { color: C.gray, textAlign: 'center', fontSize: F.sm },

  overlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  confirmBox: { backgroundColor: C.white, borderRadius: 20, padding: 24, width: '100%' },
  confirmTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, textAlign: 'center', marginBottom: 6 },
  confirmSub: { fontSize: F.sm, color: C.gray, textAlign: 'center', marginBottom: 20 },
  confirmBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, backgroundColor: C.grayLight, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  cancelTxt: { fontWeight: '600', color: C.black },
  deleteBtn: { flex: 1, backgroundColor: C.red, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  deleteTxt: { fontWeight: '700', color: C.white },
})
