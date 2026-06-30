import React, { useState, useEffect, useRef } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert, Image,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../../components/Common'
import { COLORS, FONTS, SHADOWS } from '../../utils/theme'
import api, { API_BASE } from '../../api/axios'

function mediaUrl(url) {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${API_BASE.replace('/api', '')}${url}`
}

function fmt(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

// ── Liste des conversations ───────────────────────────────────────
export function MessagesListScreen({ navigation }) {
  const { user } = useAuth()
  const { data: messages = [], isFetching, refetch } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get('/messages/').then(r => r.data),
    refetchInterval: 5000,
  })

  // Construire la liste des contacts
  const contacts = React.useMemo(() => {
    const map = new Map()
    messages.forEach(m => {
      const otherId   = m.expediteur_id === user?.id ? m.destinataire_id : m.expediteur_id
      const otherName = m.expediteur_id === user?.id ? m.destinataire    : m.expediteur
      if (!map.has(otherId)) {
        const unread = messages.filter(x => x.expediteur_id === otherId && x.destinataire_id === user?.id && !x.lu).length
        const last   = messages.filter(x => x.expediteur_id === otherId || x.destinataire_id === otherId).at(-1)
        map.set(otherId, { id: otherId, nom: otherName, unread, last })
      }
    })
    return [...map.values()]
  }, [messages, user?.id])

  return (
    <View style={styles.container}>
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Messages</Text>
      </View>
      <FlatList
        data={contacts}
        keyExtractor={c => String(c.id)}
        refreshing={isFetching}
        onRefresh={refetch}
        ListEmptyComponent={
          <View style={styles.emptyList}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Aucune conversation</Text>
          </View>
        }
        renderItem={({ item: c }) => (
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => navigation.navigate('Conversation', { userId: c.id, nom: c.nom })}>
            <Avatar nom={c.nom} size={48}/>
            <View style={styles.contactInfo}>
              <Text style={styles.contactNom}>{c.nom}</Text>
              <Text style={styles.contactLast} numberOfLines={1}>
                {c.last?.type_message === 'image' ? '📷 Photo'
                : c.last?.type_message === 'audio' ? '🎤 Vocal'
                : c.last?.contenu || 'Démarrer la conversation'}
              </Text>
            </View>
            <View style={styles.contactRight}>
              {c.last && <Text style={styles.contactTime}>{fmt(c.last.date_envoi)}</Text>}
              {c.unread > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{c.unread}</Text>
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
  const flatRef = useRef(null)
  const [texte, setTexte] = useState('')

  const { data: messages = [] } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get('/messages/').then(r => r.data),
    refetchInterval: 4000,
  })

  const visibles = messages.filter(m => m.expediteur_id === userId || m.destinataire_id === userId)

  useEffect(() => {
    navigation.setOptions({ title: nom })
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 300)
  }, [visibles.length])

  const sendMut = useMutation({
    mutationFn: data => api.post('/messages/', data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['messages'] }); setTexte('') },
  })

  const sendMediaMut = useMutation({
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
    if (status !== 'granted') { Alert.alert('Permission refusée'); return }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 })
    if (!result.canceled) sendMediaMut.mutate(result.assets[0])
  }

  const handleSend = () => {
    if (!texte.trim()) return
    sendMut.mutate({ destinataire_id: userId, contenu: texte.trim() })
  }

  const renderMsg = ({ item: m }) => {
    const isMe = m.expediteur_id === user?.id
    return (
      <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
        {!isMe && <Avatar nom={m.expediteur} size={28}/>}
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
          {m.type_message === 'image' && m.media_url ? (
            <Image
              source={{ uri: mediaUrl(m.media_url) }}
              style={styles.msgImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={[styles.msgText, isMe && styles.msgTextMe]}>{m.contenu}</Text>
          )}
          <Text style={[styles.msgTime, isMe && styles.msgTimeMe]}>{fmt(m.date_envoi)}</Text>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.convContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}>

      <FlatList
        ref={flatRef}
        data={visibles}
        keyExtractor={m => String(m.id)}
        renderItem={renderMsg}
        contentContainerStyle={styles.msgList}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Zone saisie */}
      <View style={styles.inputBar}>
        <TouchableOpacity onPress={pickImage} style={styles.mediaBtn}>
          <Text style={{ fontSize: 22 }}>📷</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.convInput}
          value={texte}
          onChangeText={setTexte}
          placeholder="Tapez un message…"
          placeholderTextColor={COLORS.gray}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, !texte.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!texte.trim()}>
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  listHeader: { padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.grayBorder },
  listTitle: { fontSize: FONTS.size.xl, fontWeight: '800', color: COLORS.black },
  emptyList: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: COLORS.gray },

  contactItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', gap: 12 },
  contactInfo: { flex: 1 },
  contactNom: { fontSize: FONTS.size.base, fontWeight: '700', color: COLORS.black },
  contactLast: { fontSize: FONTS.size.xs, color: COLORS.gray, marginTop: 2 },
  contactRight: { alignItems: 'flex-end', gap: 4 },
  contactTime: { fontSize: 10, color: COLORS.gray },
  unreadBadge: { backgroundColor: COLORS.gold, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  unreadText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },

  // Conversation
  convContainer: { flex: 1, backgroundColor: '#F0F2F5' },
  msgList: { padding: 12, gap: 8 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 6 },
  msgRowMe: { flexDirection: 'row-reverse' },
  bubble: { maxWidth: '72%', borderRadius: 18, padding: 10, ...SHADOWS.sm },
  bubbleMe: { backgroundColor: COLORS.gold, borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: COLORS.white, borderBottomLeftRadius: 4 },
  msgText: { fontSize: FONTS.size.sm, color: COLORS.black },
  msgTextMe: { color: COLORS.white },
  msgTime: { fontSize: 9, color: COLORS.gray, marginTop: 3, alignSelf: 'flex-end' },
  msgTimeMe: { color: 'rgba(255,255,255,0.7)' },
  msgImage: { width: 180, height: 180, borderRadius: 12 },

  // Input bar
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: 10, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.grayBorder, gap: 8 },
  mediaBtn: { padding: 8 },
  convInput: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: FONTS.size.sm, maxHeight: 100, color: COLORS.black },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { backgroundColor: COLORS.grayBorder },
  sendIcon: { color: COLORS.white, fontSize: 16 },
})
