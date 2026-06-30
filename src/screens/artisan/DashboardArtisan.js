import React from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../context/AuthContext'
import { Card, Badge } from '../../components/Common'
import { COLORS, FONTS, SHADOWS } from '../../utils/theme'
import api from '../../api/axios'

export default function DashboardArtisan({ navigation }) {
  const { user } = useAuth()

  const { data: demandes = [], refetch: refetchDemandes, isFetching } = useQuery({
    queryKey: ['demandes-proches'],
    queryFn: () => api.get('/demandes/proches').then(r => r.data),
    refetchInterval: 15000,
  })

  const { data: mesDevis = [], refetch: refetchDevis } = useQuery({
    queryKey: ['mes-devis'],
    queryFn: () => api.get('/demandes/mes-devis').then(r => r.data),
    refetchInterval: 15000,
  })

  const { data: messages = [] } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get('/messages/').then(r => r.data),
    refetchInterval: 10000,
  })

  const nonLus     = messages.filter(m => !m.lu).length
  const devisAccept = mesDevis.filter(d => d.statut === 'accepte').length

  const refetch = () => { refetchDemandes(); refetchDevis() }

  const ACTIONS = [
    { icon: '📋', label: 'Demandes proches', screen: 'DemandesArtisan', color: COLORS.gold,   count: demandes.length },
    { icon: '📄', label: 'Mes devis',         screen: 'MesDevis',        color: COLORS.blue,   count: mesDevis.length },
    { icon: '💬', label: 'Messages',           screen: 'Messages',        color: '#8B5CF6',     count: nonLus },
    { icon: '🖼️', label: 'Prestations',       screen: 'Prestations',     color: COLORS.green,  count: 0 },
  ]

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={COLORS.gold}/>}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour, {user?.nom?.split(' ')[0]} 👋</Text>
          <Text style={styles.metier}>{user?.metier || 'Artisan'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.notifBtn}>
          <Text style={{ fontSize: 24 }}>🔔</Text>
          {nonLus > 0 && <View style={styles.notifBadge}><Text style={styles.notifBadgeText}>{nonLus}</Text></View>}
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { label: 'Demandes proches', value: demandes.length, color: COLORS.gold  },
          { label: 'Devis soumis',     value: mesDevis.length, color: COLORS.blue  },
          { label: 'Acceptés',         value: devisAccept,     color: COLORS.green },
          { label: 'Messages',         value: nonLus,          color: '#8B5CF6'    },
        ].map(s => (
          <View key={s.label} style={styles.statCard}>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <Text style={styles.sectionTitle}>Accès rapide</Text>
      <View style={styles.actionsGrid}>
        {ACTIONS.map(a => (
          <TouchableOpacity
            key={a.screen}
            style={[styles.actionCard, { borderTopColor: a.color }]}
            onPress={() => navigation.navigate(a.screen)}
            activeOpacity={0.8}>
            <Text style={styles.actionIcon}>{a.icon}</Text>
            <Text style={styles.actionLabel}>{a.label}</Text>
            {a.count > 0 && (
              <View style={[styles.actionBadge, { backgroundColor: a.color }]}>
                <Text style={styles.actionBadgeText}>{a.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Dernières demandes proches */}
      {demandes.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Demandes près de vous</Text>
            <TouchableOpacity onPress={() => navigation.navigate('DemandesArtisan')}>
              <Text style={styles.seeAll}>Voir tout →</Text>
            </TouchableOpacity>
          </View>
          {demandes.slice(0, 3).map(d => (
            <Card key={d.id} style={styles.demandeCard}>
              <View style={styles.demandeRow}>
                <View style={styles.demandeInfo}>
                  <Text style={styles.demandeTitre} numberOfLines={1}>{d.titre}</Text>
                  <Text style={styles.demandeMeta}>
                    {d.categorie}{d.ville ? ` · ${d.ville}` : ''}
                    {d.distance_km ? ` · ${d.distance_km} km` : ''}
                  </Text>
                </View>
                <Badge statut={d.urgence === 'tres_urgent' ? 'tres_urgent' : d.urgence}/>
              </View>
              <TouchableOpacity
                style={styles.repondreBtn}
                onPress={() => navigation.navigate('DemandesArtisan', { openDemande: d.id })}>
                <Text style={styles.repondreBtnText}>Soumettre un devis →</Text>
              </TouchableOpacity>
            </Card>
          ))}
        </>
      )}

      {demandes.length === 0 && (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>Aucune demande proche</Text>
          <Text style={styles.emptySub}>Complétez votre profil avec votre localisation</Text>
        </Card>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: FONTS.size.xl, fontWeight: '800', color: COLORS.black },
  metier: { fontSize: FONTS.size.sm, color: COLORS.gold, fontWeight: '600', marginTop: 2 },
  notifBtn: { position: 'relative', padding: 8 },
  notifBadge: { position: 'absolute', top: 4, right: 4, backgroundColor: COLORS.red, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  notifBadgeText: { color: COLORS.white, fontSize: 9, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 12, padding: 10, alignItems: 'center', ...SHADOWS.sm },
  statValue: { fontSize: FONTS.size.xl, fontWeight: '800' },
  statLabel: { fontSize: 9, color: COLORS.gray, marginTop: 2, textAlign: 'center' },
  sectionTitle: { fontSize: FONTS.size.lg, fontWeight: '700', color: COLORS.black, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 8 },
  seeAll: { fontSize: FONTS.size.sm, color: COLORS.gold, fontWeight: '600' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  actionCard: { width: '47%', backgroundColor: COLORS.white, borderRadius: 14, padding: 16, alignItems: 'center', borderTopWidth: 3, ...SHADOWS.sm, position: 'relative' },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: FONTS.size.sm, fontWeight: '600', color: COLORS.black, textAlign: 'center' },
  actionBadge: { position: 'absolute', top: 8, right: 8, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  actionBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  demandeCard: { marginBottom: 10 },
  demandeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  demandeInfo: { flex: 1, marginRight: 8 },
  demandeTitre: { fontSize: FONTS.size.base, fontWeight: '700', color: COLORS.black },
  demandeMeta: { fontSize: FONTS.size.xs, color: COLORS.gray, marginTop: 2 },
  repondreBtn: { backgroundColor: COLORS.goldLight, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  repondreBtnText: { color: COLORS.goldDark, fontWeight: '700', fontSize: FONTS.size.sm },
  emptyCard: { alignItems: 'center', padding: 24 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyTitle: { fontSize: FONTS.size.base, fontWeight: '700', color: COLORS.black },
  emptySub: { fontSize: FONTS.size.xs, color: COLORS.gray, textAlign: 'center', marginTop: 4 },
})
