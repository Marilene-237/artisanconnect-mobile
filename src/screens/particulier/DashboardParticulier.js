import React from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, FlatList,
} from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../context/AuthContext'
import { Card, Badge, Empty } from '../../components/UI'
import { C, F, S } from '../../utils/theme'
import api from '../../api/axios'

export default function DashboardParticulier({ navigation }) {
  const { user } = useAuth()

  const { data: demandes = [], refetch, isFetching } = useQuery({
    queryKey: ['demandes'],
    queryFn:  () => api.get('/demandes/').then(r => r.data),
    refetchInterval: 15000,
  })

  const { data: messages = [] } = useQuery({
    queryKey: ['messages'],
    queryFn:  () => api.get('/messages/').then(r => r.data),
    refetchInterval: 8000,
  })

  const { data: notifs = { unread_count: 0 } } = useQuery({
    queryKey: ['notifications'],
    queryFn:  () => api.get('/notifications').then(r => r.data),
    refetchInterval: 10000,
  })

  const nonLus    = messages.filter(m => !m.lu).length
  const enAttente = demandes.filter(d => d.statut === 'en_attente').length
  const enCours   = demandes.filter(d => d.statut === 'en_cours').length
  const terminees = demandes.filter(d => d.statut === 'termine').length
  const totalDevis = demandes.reduce((acc, d) => acc + (d.devis?.length ?? 0), 0)

  const STATS = [
    { label: 'Demandes',  value: demandes.length, color: C.gold,   icon: '📋' },
    { label: 'En attente',value: enAttente,        color: C.amber,  icon: '⏳' },
    { label: 'En cours',  value: enCours,          color: C.blue,   icon: '⚙️' },
    { label: 'Terminées', value: terminees,        color: C.green,  icon: '✅' },
  ]

  const ACTIONS = [
    { icon: '🔍', label: 'Trouver un artisan', screen: 'ArtisansList', color: C.gold,   bg: C.goldLight   },
    { icon: '📋', label: 'Mes demandes',        screen: 'Demandes',     color: C.blue,   bg: C.blueLight   },
    { icon: '💬', label: 'Messages',            screen: 'Messages',     color: C.purple, bg: C.purpleLight, badge: nonLus },
    { icon: '🔔', label: 'Notifications',       screen: 'Notifications',color: C.red,    bg: C.redLight,    badge: notifs.unread_count },
    { icon: '📄', label: 'Mes devis',           screen: 'MesDevis',     color: C.green,  bg: C.greenLight,  badge: totalDevis },
    { icon: '👤', label: 'Mon profil',          screen: 'Profile',      color: C.gray,   bg: C.grayLight   },
  ]

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}>

      {/* ── En-tête ── */}
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Bonjour 👋</Text>
          <Text style={s.name}>{user?.nom}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={s.notifBtn}>
          <Text style={{ fontSize: 26 }}>🔔</Text>
          {notifs.unread_count > 0 && (
            <View style={s.notifDot}>
              <Text style={s.notifDotTxt}>{notifs.unread_count}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Stats en ligne ── */}
      <View style={s.statsRow}>
        {STATS.map(stat => (
          <View key={stat.label} style={s.statCard}>
            <Text style={{ fontSize: 18 }}>{stat.icon}</Text>
            <Text style={[s.statVal, { color: stat.color }]}>{stat.value}</Text>
            <Text style={s.statLbl}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* ── Actions rapides ── */}
      <Text style={s.sectionTitle}>Actions rapides</Text>
      <View style={s.actionsGrid}>
        {ACTIONS.map(a => (
          <TouchableOpacity
            key={a.screen}
            style={[s.actionCard, { backgroundColor: a.bg, borderColor: a.color }]}
            onPress={() => navigation.navigate(a.screen)}
            activeOpacity={0.8}>
            {a.badge > 0 && (
              <View style={[s.actionBadge, { backgroundColor: a.color }]}>
                <Text style={s.actionBadgeTxt}>{a.badge}</Text>
              </View>
            )}
            <Text style={{ fontSize: 30, marginBottom: 6 }}>{a.icon}</Text>
            <Text style={[s.actionLbl, { color: a.color }]}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Devis reçus ── */}
      {totalDevis > 0 && (
        <>
          <View style={s.secRow}>
            <Text style={s.sectionTitle}>Devis reçus ({totalDevis})</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Demandes')}>
              <Text style={s.seeAll}>Gérer →</Text>
            </TouchableOpacity>
          </View>
          {demandes.filter(d => d.devis?.length > 0).slice(0, 3).map(d => (
            <Card key={d.id} style={s.devisCard}
              onPress={() => navigation.navigate('Demandes')}>
              <View style={s.devisRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.devisTitre} numberOfLines={1}>{d.titre}</Text>
                  <Text style={s.devisMeta}>{d.devis.length} devis · {d.categorie || 'Général'}</Text>
                </View>
                <Badge statut={d.statut}/>
              </View>
            </Card>
          ))}
        </>
      )}

      {/* ── Dernières demandes ── */}
      {demandes.length > 0 ? (
        <>
          <View style={s.secRow}>
            <Text style={s.sectionTitle}>Mes demandes récentes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Demandes')}>
              <Text style={s.seeAll}>Voir tout →</Text>
            </TouchableOpacity>
          </View>
          {demandes.slice(0, 3).map(d => (
            <Card key={d.id} style={s.demCard} onPress={() => navigation.navigate('Demandes')}>
              <View style={s.demRow}>
                <Text style={{ fontSize: 22 }}>
                  {d.statut === 'termine' ? '✅' : d.statut === 'en_cours' ? '⚙️' : d.devis?.length > 0 ? '📩' : '⏳'}
                </Text>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={s.demTitre} numberOfLines={1}>{d.titre}</Text>
                  <Text style={s.demMeta}>{d.categorie || 'Général'}</Text>
                </View>
                <Badge statut={d.statut}/>
              </View>
            </Card>
          ))}
        </>
      ) : (
        <Card style={s.emptyCard}>
          <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 8 }}>🏠</Text>
          <Text style={s.emptyTitle}>Aucune demande</Text>
          <Text style={s.emptySub}>Décrivez votre problème et trouvez l'artisan parfait</Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => navigation.navigate('Demandes')}>
            <Text style={s.emptyBtnTxt}>🔧 Faire une demande</Text>
          </TouchableOpacity>
        </Card>
      )}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: F.sm, color: C.gray },
  name: { fontSize: F['2xl'], fontWeight: '800', color: C.black },
  notifBtn: { position: 'relative', padding: 4 },
  notifDot: { position: 'absolute', top: 0, right: 0, backgroundColor: C.red, borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  notifDotTxt: { color: C.white, fontSize: 9, fontWeight: '700' },

  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: C.white, borderRadius: 14, padding: 10, alignItems: 'center', gap: 3, ...S.shadow },
  statVal: { fontSize: F.xl, fontWeight: '800' },
  statLbl: { fontSize: 9, color: C.gray, textAlign: 'center' },

  sectionTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, marginBottom: 12 },
  secRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 8 },
  seeAll: { fontSize: F.sm, color: C.gold, fontWeight: '600' },

  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  actionCard: {
    width: '30%', borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 1.5, position: 'relative',
    ...S.shadow,
  },
  actionBadge: { position: 'absolute', top: 6, right: 6, borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  actionBadgeTxt: { color: C.white, fontSize: 9, fontWeight: '700' },
  actionLbl: { fontSize: F.xs, fontWeight: '700', textAlign: 'center' },

  devisCard: { marginBottom: 8, borderLeftWidth: 3, borderLeftColor: C.gold },
  devisRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  devisTitre: { fontSize: F.base, fontWeight: '600', color: C.black },
  devisMeta: { fontSize: F.xs, color: C.gray, marginTop: 2 },

  demCard: { marginBottom: 8 },
  demRow: { flexDirection: 'row', alignItems: 'center' },
  demTitre: { fontSize: F.base, fontWeight: '600', color: C.black },
  demMeta: { fontSize: F.xs, color: C.gray, marginTop: 2 },

  emptyCard: { alignItems: 'center', padding: 28 },
  emptyTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, marginBottom: 6 },
  emptySub: { fontSize: F.sm, color: C.gray, textAlign: 'center' },
  emptyBtn: { backgroundColor: C.gold, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, marginTop: 14 },
  emptyBtnTxt: { color: C.white, fontWeight: '700', fontSize: F.sm },
})
