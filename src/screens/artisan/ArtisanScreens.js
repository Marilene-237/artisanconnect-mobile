import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, FlatList,
  TouchableOpacity, Modal, TextInput, Alert, RefreshControl,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../context/AuthContext'
import { Card, Badge, Btn, Empty, Loading } from '../../components/UI'
import { C, F, S } from '../../utils/theme'
import api from '../../api/axios'

// ── Dashboard Artisan ─────────────────────────────────────────────
export function DashboardArtisan({ navigation }) {
  const { user } = useAuth()

  const { data: demandes = [], refetch, isFetching } = useQuery({
    queryKey: ['demandes-proches'],
    queryFn:  () => api.get('/demandes/proches').then(r => r.data),
    refetchInterval: 15000,
  })

  const { data: mesDevis = [] } = useQuery({
    queryKey: ['mes-devis'],
    queryFn:  () => api.get('/demandes/mes-devis').then(r => r.data),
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

  const nonLus     = messages.filter(m => !m.lu).length
  const devisAcc   = mesDevis.filter(d => d.statut === 'accepte').length
  const devisAtt   = mesDevis.filter(d => d.statut === 'en_attente').length

  const ACTIONS = [
    { icon: '📋', label: 'Demandes proches',  screen: 'DemandesArtisan', color: C.gold,   bg: C.goldLight,   badge: demandes.length },
    { icon: '📄', label: 'Mes devis',          screen: 'MesDevis',        color: C.blue,   bg: C.blueLight,   badge: devisAtt },
    { icon: '💬', label: 'Messages',           screen: 'Messages',        color: C.purple, bg: C.purpleLight, badge: nonLus },
    { icon: '🖼️', label: 'Mes prestations',   screen: 'Prestations',     color: C.green,  bg: C.greenLight },
    { icon: '💰', label: 'Mes tarifs',         screen: 'MesTarifs',       color: C.amber,  bg: C.amberLight },
    { icon: '👤', label: 'Mon profil',         screen: 'Profile',         color: C.gray,   bg: C.grayLight },
  ]

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}>

      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Bonjour 👋</Text>
          <Text style={s.name}>{user?.nom}</Text>
          <Text style={s.metier}>🔧 {user?.metier || 'Artisan'}</Text>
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

      {/* Stats */}
      <View style={s.statsRow}>
        {[
          { label: 'Demandes', value: demandes.length, color: C.gold,  icon: '📋' },
          { label: 'Devis',    value: mesDevis.length, color: C.blue,  icon: '📄' },
          { label: 'Acceptés', value: devisAcc,        color: C.green, icon: '✅' },
          { label: 'Messages', value: nonLus,          color: C.purple,icon: '💬' },
        ].map(st => (
          <View key={st.label} style={s.statCard}>
            <Text style={{ fontSize: 16 }}>{st.icon}</Text>
            <Text style={[s.statVal, { color: st.color }]}>{st.value}</Text>
            <Text style={s.statLbl}>{st.label}</Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <Text style={s.sectionTitle}>Accès rapide</Text>
      <View style={s.actionsGrid}>
        {ACTIONS.map(a => (
          <TouchableOpacity key={a.screen}
            style={[s.actionCard, { backgroundColor: a.bg, borderColor: a.color }]}
            onPress={() => navigation.navigate(a.screen)} activeOpacity={0.8}>
            {a.badge > 0 && <View style={[s.actionBadge, { backgroundColor: a.color }]}><Text style={s.actionBadgeTxt}>{a.badge}</Text></View>}
            <Text style={{ fontSize: 28, marginBottom: 6 }}>{a.icon}</Text>
            <Text style={[s.actionLbl, { color: a.color }]}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Demandes proches récentes */}
      {demandes.length > 0 && (
        <>
          <View style={s.secRow}>
            <Text style={s.sectionTitle}>Demandes près de vous</Text>
            <TouchableOpacity onPress={() => navigation.navigate('DemandesArtisan')}>
              <Text style={s.seeAll}>Voir tout →</Text>
            </TouchableOpacity>
          </View>
          {demandes.slice(0, 3).map(d => (
            <Card key={d.id} style={s.dCard} onPress={() => navigation.navigate('DemandesArtisan')}>
              <View style={s.dRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.dTitre} numberOfLines={1}>{d.titre}</Text>
                  <Text style={s.dMeta}>
                    {d.categorie}{d.ville ? ` · 📍 ${d.ville}` : ''}
                    {d.distance_km != null ? ` · ${d.distance_km} km` : ''}
                  </Text>
                </View>
                <Badge statut={d.urgence !== 'normal' ? d.urgence : d.statut}/>
              </View>
              <View style={s.repondreBtn}>
                <Text style={s.repondreBtnTxt}>📄 Soumettre un devis →</Text>
              </View>
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  )
}

// ── Demandes proches (vue artisan) ────────────────────────────────
export function DemandesArtisanScreen({ navigation, route }) {
  const qc = useQueryClient()
  const [selId, setSelId]   = useState(route.params?.openDemande || null)
  const [form,  setForm]    = useState({ montant: '', delai_jours: '', description: '' })

  const { data: demandes = [], isFetching, refetch } = useQuery({
    queryKey: ['demandes-proches'],
    queryFn:  () => api.get('/demandes/proches').then(r => r.data),
    refetchInterval: 15000,
  })

  const soumettreDevis = useMutation({
    mutationFn: ({ demandeId, data }) => api.post(`/demandes/${demandeId}/devis`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['demandes-proches'] })
      setSelId(null)
      setForm({ montant: '', delai_jours: '', description: '' })
      Alert.alert('✅ Devis envoyé !', 'Le particulier sera notifié de votre devis.')
    },
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const demandeSelectionnee = selId ? demandes.find(d => d.id === selId) : null

  const handleSoumettre = () => {
    const montant = Number(form.montant)
    const delai   = Number(form.delai_jours)
    if (!montant || montant <= 0) { Alert.alert('Montant invalide'); return }
    if (!delai   || delai <= 0)  { Alert.alert('Délai invalide'); return }
    if (!form.description.trim()) { Alert.alert('Description requise'); return }
    soumettreDevis.mutate({ demandeId: selId, data: { montant, delai_jours: delai, description: form.description.trim() } })
  }

  const renderDemande = ({ item: d }) => (
    <Card style={s.demCard} onPress={() => { setSelId(d.id); setForm({ montant: '', delai_jours: '', description: '' }) }}>
      <View style={s.demRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.dTitre} numberOfLines={1}>{d.titre}</Text>
          {d.description && <Text style={s.dDesc} numberOfLines={2}>{d.description}</Text>}
          <View style={s.demTags}>
            {d.categorie && <View style={s.tag}><Text style={s.tagTxt}>{d.categorie}</Text></View>}
            {d.ville && <View style={s.tag}><Text style={s.tagTxt}>📍 {d.ville}</Text></View>}
            {d.distance_km != null && <View style={s.tag}><Text style={s.tagTxt}>📏 {d.distance_km} km</Text></View>}
          </View>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <Badge statut={d.urgence !== 'normal' ? d.urgence : 'normal'}/>
          <Text style={s.dateStr}>{new Date(d.date_creation).toLocaleDateString('fr-FR')}</Text>
        </View>
      </View>
    </Card>
  )

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={s.header}>
        <View>
          <Text style={s.sectionTitle}>Demandes proches</Text>
          <Text style={{ fontSize: F.xs, color: C.gray }}>{demandes.length} demande{demandes.length > 1 ? 's' : ''} dans votre zone</Text>
        </View>
      </View>
      <FlatList
        data={demandes}
        keyExtractor={d => String(d.id)}
        renderItem={renderDemande}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}
        ListEmptyComponent={<Empty icon="📍" title="Aucune demande proche" sub="Mettez à jour votre localisation dans votre profil"/>}
      />

      {/* Modal soumettre devis */}
      <Modal visible={!!selId} animationType="slide" presentationStyle="pageSheet">
        <View style={{ flex: 1, backgroundColor: C.white }}>
          <View style={s.modalHead}>
            <View>
              <Text style={s.modalTitle}>Soumettre un devis</Text>
              <Text style={s.modalSub} numberOfLines={1}>{demandeSelectionnee?.titre}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelId(null)} style={{ padding: 4 }}>
              <Text style={{ fontSize: 20, color: C.gray }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.modalBody} keyboardShouldPersistTaps="handled">
            {/* Infos demande */}
            {demandeSelectionnee && (
              <View style={s.demInfoBox}>
                <Text style={s.demInfoTitre}>{demandeSelectionnee.titre}</Text>
                {demandeSelectionnee.description && <Text style={s.demInfoDesc}>{demandeSelectionnee.description}</Text>}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {demandeSelectionnee.categorie && <Badge statut="en_attente"/>}
                  {demandeSelectionnee.ville && <View style={s.tag}><Text style={s.tagTxt}>📍 {demandeSelectionnee.ville}</Text></View>}
                </View>
              </View>
            )}

            <Text style={s.fieldLbl}>Montant (FCFA) *</Text>
            <TextInput style={s.inp} value={form.montant} onChangeText={v => setForm(f => ({ ...f, montant: v }))} placeholder="Ex: 25000" keyboardType="numeric" placeholderTextColor={C.gray}/>

            <Text style={s.fieldLbl}>Délai (jours) *</Text>
            <TextInput style={s.inp} value={form.delai_jours} onChangeText={v => setForm(f => ({ ...f, delai_jours: v }))} placeholder="Ex: 3" keyboardType="numeric" placeholderTextColor={C.gray}/>

            <Text style={s.fieldLbl}>Description de l'intervention *</Text>
            <TextInput style={[s.inp, { height: 100, textAlignVertical: 'top' }]} value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} placeholder="Décrivez les travaux, matériaux inclus…" multiline placeholderTextColor={C.gray}/>

            <Btn title="📤 Envoyer le devis" onPress={handleSoumettre} loading={soumettreDevis.isPending} style={{ marginTop: 20 }}/>
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}

// ── Mes Devis (artisan) ───────────────────────────────────────────
export function MesDevisScreen({ navigation }) {
  const qc = useQueryClient()

  const { data: devis = [], isLoading, refetch, isFetching } = useQuery({
    queryKey: ['mes-devis'],
    queryFn:  () => api.get('/demandes/mes-devis').then(r => r.data),
    refetchInterval: 15000,
  })

  const terminerMut = useMutation({
    mutationFn: id => api.put(`/devis/${id}/terminer`),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['mes-devis'] }); Alert.alert('✅', 'Travail déclaré terminé ! Le particulier sera notifié.') },
    onError:    err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const total    = devis.length
  const acceptes = devis.filter(d => d.statut === 'accepte').length
  const attente  = devis.filter(d => d.statut === 'en_attente').length
  const refuses  = devis.filter(d => d.statut === 'refuse').length

  if (isLoading) return <Loading/>

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={s.header}>
        <Text style={s.sectionTitle}>Mes devis</Text>
        <Text style={{ fontSize: F.xs, color: C.gray }}>{total} devis soumis</Text>
      </View>

      {/* Stats */}
      {total > 0 && (
        <View style={[s.statsRow, { margin: 16, marginBottom: 0 }]}>
          {[
            { label: 'Acceptés',  value: acceptes, color: C.green },
            { label: 'En attente',value: attente,  color: C.amber },
            { label: 'Refusés',   value: refuses,  color: C.red   },
          ].map(st => (
            <View key={st.label} style={[s.statCard, { flex: 1 }]}>
              <Text style={[s.statVal, { color: st.color }]}>{st.value}</Text>
              <Text style={s.statLbl}>{st.label}</Text>
            </View>
          ))}
        </View>
      )}

      <FlatList
        data={devis}
        keyExtractor={d => String(d.id)}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}
        ListEmptyComponent={<Empty icon="📄" title="Aucun devis soumis" sub="Répondez aux demandes proches pour soumettre des devis"/>}
        renderItem={({ item: dv }) => (
          <Card style={[s.devisCard, { borderLeftColor: dv.statut === 'accepte' ? C.green : dv.statut === 'refuse' ? C.red : C.gold }]}>
            <View style={s.devisHead}>
              <View style={{ flex: 1 }}>
                <Text style={s.devisDemande} numberOfLines={1}>{dv.demande?.titre || 'Demande'}</Text>
                <Text style={s.devisVille}>
                  {dv.demande?.categorie || ''}
                  {dv.demande?.ville ? ` · 📍 ${dv.demande.ville}` : ''}
                </Text>
              </View>
              <Badge statut={dv.statut}/>
            </View>
            <View style={s.devisMontantRow}>
              <Text style={s.devisMontant}>{Number(dv.montant).toLocaleString('fr-FR')} FCFA</Text>
              <Text style={s.devisDelai}>⏱ {dv.delai_jours} jour{dv.delai_jours > 1 ? 's' : ''}</Text>
            </View>
            <Text style={s.devisDesc} numberOfLines={2}>{dv.description}</Text>
            {dv.statut === 'accepte' && (
              <TouchableOpacity
                style={s.terminerBtn}
                onPress={() => Alert.alert('Travail terminé ?', 'Déclarez le travail comme terminé ?', [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Confirmer', onPress: () => terminerMut.mutate(dv.id) }
                ])}>
                <Text style={s.terminerBtnTxt}>✅ Déclarer le travail terminé</Text>
              </TouchableOpacity>
            )}
          </Card>
        )}
      />
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 40 },
  header: { backgroundColor: C.white, padding: 16, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  greeting: { fontSize: F.sm, color: C.gray },
  name: { fontSize: F['2xl'], fontWeight: '800', color: C.black },
  metier: { fontSize: F.sm, color: C.gold, fontWeight: '600', marginTop: 2 },
  notifBtn: { position: 'relative', padding: 4 },
  notifDot: { position: 'absolute', top: 0, right: 0, backgroundColor: C.red, borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  notifDotTxt: { color: C.white, fontSize: 9, fontWeight: '700' },

  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: C.white, borderRadius: 14, padding: 10, alignItems: 'center', gap: 2, ...S.shadow },
  statVal: { fontSize: F.xl, fontWeight: '800' },
  statLbl: { fontSize: 9, color: C.gray, textAlign: 'center' },

  sectionTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, marginBottom: 4 },
  secRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 8 },
  seeAll: { fontSize: F.sm, color: C.gold, fontWeight: '600' },

  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  actionCard: { width: '30%', borderRadius: 14, padding: 12, alignItems: 'center', borderWidth: 1.5, position: 'relative', ...S.shadow },
  actionBadge: { position: 'absolute', top: 6, right: 6, borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  actionBadgeTxt: { color: C.white, fontSize: 9, fontWeight: '700' },
  actionLbl: { fontSize: F.xs, fontWeight: '700', textAlign: 'center' },

  dCard: { marginBottom: 10 },
  demCard: { marginBottom: 10 },
  dRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  demRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  dTitre: { fontSize: F.base, fontWeight: '700', color: C.black },
  dDesc: { fontSize: F.xs, color: C.gray, marginTop: 3, lineHeight: 17 },
  dMeta: { fontSize: F.xs, color: C.gray, marginTop: 2 },
  demTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  dateStr: { fontSize: 10, color: C.gray },
  tag: { backgroundColor: C.grayLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tagTxt: { fontSize: 10, color: C.gray, fontWeight: '600' },
  repondreBtn: { backgroundColor: C.goldLight, borderRadius: 10, paddingVertical: 8, alignItems: 'center', marginTop: 10 },
  repondreBtnTxt: { color: C.goldDark, fontWeight: '700', fontSize: F.xs },
  list: { padding: 16, paddingBottom: 40 },

  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  modalTitle: { fontSize: F.xl, fontWeight: '700', color: C.black },
  modalSub: { fontSize: F.xs, color: C.gray, marginTop: 2, maxWidth: 260 },
  modalBody: { padding: 16, paddingBottom: 40 },
  demInfoBox: { backgroundColor: C.grayLight, borderRadius: 12, padding: 14, marginBottom: 16 },
  demInfoTitre: { fontSize: F.base, fontWeight: '700', color: C.black },
  demInfoDesc: { fontSize: F.sm, color: C.gray, marginTop: 4, lineHeight: 20 },
  fieldLbl: { fontSize: F.sm, fontWeight: '600', color: C.black, marginBottom: 7, marginTop: 12 },
  inp: { borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: F.base, color: C.black },

  devisCard: { borderLeftWidth: 4, marginBottom: 12 },
  devisHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 },
  devisDemande: { fontSize: F.base, fontWeight: '700', color: C.black },
  devisVille: { fontSize: F.xs, color: C.gray, marginTop: 2 },
  devisMontantRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  devisMontant: { fontSize: F.lg, fontWeight: '800', color: C.gold },
  devisDelai: { fontSize: F.sm, color: C.gray },
  devisDesc: { fontSize: F.xs, color: C.gray, lineHeight: 17 },
  terminerBtn: { backgroundColor: C.greenLight, borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 10 },
  terminerBtnTxt: { color: C.green, fontWeight: '700', fontSize: F.sm },
})
