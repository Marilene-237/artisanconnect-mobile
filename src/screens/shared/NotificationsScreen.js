import React from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { COLORS, FONTS } from '../../utils/theme'
import api from '../../api/axios'

const ACTION_CONFIG = {
  message_sent:       { icon: '💬', color: COLORS.blueLight,  text: COLORS.blue  },
  nouvelle_demande:   { icon: '📋', color: COLORS.amberLight, text: COLORS.amber },
  devis_propose:      { icon: '📄', color: COLORS.goldLight,  text: COLORS.gold  },
  devis_accepte:      { icon: '✅', color: COLORS.greenLight, text: COLORS.green },
  devis_refuse:       { icon: '❌', color: COLORS.redLight,   text: COLORS.red   },
  new_review:         { icon: '⭐', color: COLORS.amberLight, text: COLORS.amber },
  account_activated:  { icon: '🎉', color: COLORS.greenLight, text: COLORS.green },
  travail_termine:    { icon: '🏁', color: COLORS.blueLight,  text: COLORS.blue  },
  litige_ouvert:      { icon: '⚖️', color: COLORS.redLight,   text: COLORS.red   },
  paiement_recu:      { icon: '💰', color: COLORS.greenLight, text: COLORS.green },
  info:               { icon: '🔔', color: COLORS.grayLight,  text: COLORS.gray  },
}

function getLink(action) {
  const map = {
    message_sent:     'Messages',
    nouvelle_demande: 'Demandes',
    devis_propose:    'Demandes',
    devis_accepte:    'Demandes',
    devis_refuse:     'Demandes',
    travail_termine:  'Demandes',
    new_review:       'Profile',
    paiement_recu:    'Demandes',
    litige_ouvert:    'Litiges',
  }
  return map[action] || null
}

export default function NotificationsScreen({ navigation }) {
  const qc = useQueryClient()

  const { data: notifData = { notifications: [], unread_count: 0 }, isFetching, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then(r => r.data),
    refetchInterval: 10000,
  })

  const markReadMut = useMutation({
    mutationFn: id => api.put(`/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const markAllMut = useMutation({
    mutationFn: () => api.put('/notifications/mark-all-read'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const handlePress = (notif) => {
    if (!notif.is_read) markReadMut.mutate(notif.id)
    const screen = getLink(notif.action)
    if (screen) navigation.navigate(screen)
  }

  const renderNotif = ({ item: n }) => {
    const cfg = ACTION_CONFIG[n.action] || ACTION_CONFIG.info
    const date = new Date(n.created_at)
    const dateStr = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

    return (
      <TouchableOpacity
        style={[styles.notifItem, !n.is_read && styles.notifItemUnread]}
        onPress={() => handlePress(n)}
        activeOpacity={0.7}>
        <View style={[styles.iconBox, { backgroundColor: cfg.color }]}>
          <Text style={styles.iconText}>{cfg.icon}</Text>
        </View>
        <View style={styles.notifContent}>
          <Text style={[styles.notifMsg, !n.is_read && styles.notifMsgBold]} numberOfLines={2}>
            {n.message}
          </Text>
          <Text style={styles.notifDate}>{dateStr}</Text>
        </View>
        {!n.is_read && <View style={styles.dot}/>}
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {notifData.unread_count > 0 && (
          <TouchableOpacity onPress={() => markAllMut.mutate()}>
            <Text style={styles.markAll}>Tout lire</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifData.notifications}
        keyExtractor={n => String(n.id)}
        renderItem={renderNotif}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={COLORS.gold}/>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyText}>Aucune notification</Text>
          </View>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.grayBorder },
  title: { fontSize: FONTS.size.xl, fontWeight: '800', color: COLORS.black },
  markAll: { fontSize: FONTS.size.sm, color: COLORS.gold, fontWeight: '600' },
  notifItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', gap: 12, backgroundColor: COLORS.white },
  notifItemUnread: { backgroundColor: '#FEFDF7' },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', shrink: 0 },
  iconText: { fontSize: 20 },
  notifContent: { flex: 1 },
  notifMsg: { fontSize: FONTS.size.sm, color: COLORS.black, lineHeight: 20 },
  notifMsgBold: { fontWeight: '600' },
  notifDate: { fontSize: 10, color: COLORS.gray, marginTop: 3 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.gold },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: COLORS.gray },
})
