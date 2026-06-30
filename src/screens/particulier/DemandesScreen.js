import React, { useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, ScrollView, TextInput, Alert, RefreshControl,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, Badge, Btn, Empty, Stars } from '../../components/UI'
import { C, F, S } from '../../utils/theme'
import api from '../../api/axios'

const CATS = ['Plomberie','Électricité','Maçonnerie','Menuiserie','Peinture',
  'Climatisation','Serrurerie','Carrelage','Toiture','Jardinage',
  'Soudure','Informatique','Mécanique','Couture','Autre']

export default function DemandesScreen({ navigation }) {
  const qc = useQueryClient()
  const [modal,     setModal]     = useState(null) // null | 'form' | 'devis'
  const [selId,     setSelId]     = useState(null)
  const [form,      setForm]      = useState({ titre:'', description:'', categorie:'', urgence:'normal', ville:'' })
  const [showConfirm, setShowConfirm] = useState(null)

  const { data: demandes = [], isFetching, refetch } = useQuery({
    queryKey: ['demandes'],
    queryFn:  () => api.get('/demandes/').then(r => r.data),
    refetchInterval: 15000,
  })

  const creerMut = useMutation({
    mutationFn: d => api.post('/demandes/', d),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['demandes'] })
      setModal(null)
      setForm({ titre:'', description:'', categorie:'', urgence:'normal', ville:'' })
      const msg = res.data?.message || 'Demande envoyée aux artisans du domaine !'
      Alert.alert('✅ Demande créée', msg)
    },
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const accepterMut = useMutation({
    mutationFn: ({ demandeId, devisId }) => api.put(`/demandes/${demandeId}/devis/${devisId}/accepter`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['demandes'] }); Alert.alert('✅', 'Devis accepté ! L\'artisan sera notifié.') },
  })

  const refuserMut = useMutation({
    mutationFn: ({ demandeId, devisId }) => api.put(`/demandes/${demandeId}/devis/${devisId}/refuser`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['demandes'] }),
  })

  const supprimerMut = useMutation({
    mutationFn: id => api.delete(`/demandes/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['demandes'] }); setShowConfirm(null) },
  })

  const demandeSelectionnee = selId ? demandes.find(d => d.id === selId) : null
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const renderDemande = ({ item: d }) => {
    const devisAccepte = d.devis?.find(dv => dv.statut === 'accepte')
    const devisTermine = d.devis?.find(dv => dv.statut === 'termine')
    const nbDevis      = d.devis?.length || 0
    const barColor     = d.statut === 'termine' ? C.green : d.statut === 'en_cours' ? C.blue : nbDevis > 0 ? C.gold : C.grayBorder
    const emoji        = d.statut === 'termine' ? '✅' : d.statut === 'en_cours' ? '⚙️' : nbDevis > 0 ? '📩' : '⏳'

    return (
      <Card style={s.dCard}>
        <View style={[s.dBar, { backgroundColor: barColor }]}/>
        <View style={s.dBody}>
          <View style={s.dHead}>
            <Text style={{ fontSize: 22 }}>{emoji}</Text>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={s.dTitre} numberOfLines={1}>{d.titre}</Text>
              <Text style={s.dMeta}>
                {new Date(d.date_creation).toLocaleDateString('fr-FR')}
                {d.categorie ? ` · ${d.categorie}` : ''}
              </Text>
            </View>
            <Badge statut={d.statut}/>
          </View>

          {/* Infos */}
          <View style={s.tagsRow}>
            {nbDevis > 0 && <View style={s.tag}><Text style={s.tagTxt}>📩 {nbDevis} devis</Text></View>}
            {devisAccepte && <View style={[s.tag, { backgroundColor: C.greenLight }]}><Text style={[s.tagTxt, { color: C.green }]}>✅ {devisAccepte.artisan_nom}</Text></View>}
            {d.ville && <View style={s.tag}><Text style={s.tagTxt}>📍 {d.ville}</Text></View>}
            {d.urgence !== 'normal' && <Badge statut={d.urgence}/>}
          </View>

          {/* Boutons */}
          <View style={s.btnsRow}>
            <TouchableOpacity style={s.btnDetails} onPress={() => { setSelId(d.id); setModal('devis') }}>
              <Text style={s.btnDetailsTxt}>📋 Détails{nbDevis > 0 ? ` (${nbDevis} devis)` : ''}</Text>
            </TouchableOpacity>

            {d.statut === 'en_cours' && devisAccepte && (
              <TouchableOpacity style={s.btnPayer}
                onPress={() => navigation.navigate('Paiement', { demandeId: d.id, devisId: devisAccepte.id })}>
                <Text style={s.btnPayerTxt}>💳 Payer</Text>
              </TouchableOpacity>
            )}

            {d.statut === 'termine' && devisTermine && (
              <TouchableOpacity style={s.btnEvaluer}
                onPress={() => navigation.navigate('Satisfaction', { devisId: devisTermine.id, artisanId: devisTermine.artisan_id })}>
                <Text style={s.btnEvaluerTxt}>⭐ Évaluer</Text>
              </TouchableOpacity>
            )}

            {d.statut === 'en_attente' && (
              <TouchableOpacity style={s.btnSupp} onPress={() => setShowConfirm(d.id)}>
                <Text style={{ color: C.red, fontSize: 16 }}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    )
  }

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.headerTitle}>Mes demandes</Text>
          <Text style={s.headerSub}>{demandes.length} demande{demandes.length > 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={() => setModal('form')}>
          <Text style={s.addBtnTxt}>+ Nouvelle</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={demandes}
        keyExtractor={d => String(d.id)}
        renderItem={renderDemande}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}
        ListEmptyComponent={<Empty icon="📋" title="Aucune demande" sub="Faites votre première demande pour trouver un artisan" btnLabel="🔧 Faire une demande" onBtn={() => setModal('form')}/>}
      />

      {/* ── MODAL CRÉER DEMANDE ── */}
      <Modal visible={modal === 'form'} animationType="slide" presentationStyle="pageSheet">
        <View style={s.modal}>
          <View style={s.modalHead}>
            <Text style={s.modalTitle}>Nouvelle demande</Text>
            <TouchableOpacity onPress={() => setModal(null)} style={s.closeBtn}>
              <Text style={s.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.modalBody} keyboardShouldPersistTaps="handled">

            <Text style={s.fieldLbl}>Titre *</Text>
            <TextInput style={s.inp} placeholder="Ex: Réparation fuite d'eau" value={form.titre} onChangeText={v => set('titre', v)} placeholderTextColor={C.gray}/>

            <Text style={s.fieldLbl}>Description (optionnel)</Text>
            <TextInput style={[s.inp, { height: 80, textAlignVertical: 'top' }]} placeholder="Décrivez le problème…" value={form.description} onChangeText={v => set('description', v)} multiline placeholderTextColor={C.gray}/>

            <Text style={s.fieldLbl}>Catégorie</Text>
            <TextInput style={s.inp} placeholder="Plomberie, Électricité…" value={form.categorie} onChangeText={v => set('categorie', v)} placeholderTextColor={C.gray}/>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
              {CATS.map(c => (
                <TouchableOpacity key={c} onPress={() => set('categorie', c)}
                  style={[s.catChip, form.categorie === c && s.catChipOn]}>
                  <Text style={[s.catChipTxt, form.categorie === c && { color: C.goldDark }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={s.fieldLbl}>Ville</Text>
            <TextInput style={s.inp} placeholder="Yaoundé, Douala…" value={form.ville} onChangeText={v => set('ville', v)} placeholderTextColor={C.gray}/>

            <Text style={s.fieldLbl}>Urgence</Text>
            <View style={s.urgRow}>
              {[['normal','🟢 Normal'],['urgent','🟠 Urgent'],['tres_urgent','🔴 Très urgent']].map(([val, lbl]) => (
                <TouchableOpacity key={val} onPress={() => set('urgence', val)}
                  style={[s.urgBtn, form.urgence === val && s.urgBtnOn]}>
                  <Text style={[s.urgBtnTxt, form.urgence === val && { color: C.white }]}>{lbl}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Btn title="✅ Soumettre" onPress={() => { if (!form.titre.trim()) { Alert.alert('Titre requis'); return }; creerMut.mutate(form) }} loading={creerMut.isPending} style={{ marginTop: 20 }}/>
          </ScrollView>
        </View>
      </Modal>

      {/* ── MODAL DEVIS ── */}
      <Modal visible={modal === 'devis'} animationType="slide" presentationStyle="pageSheet">
        <View style={s.modal}>
          <View style={s.modalHead}>
            <View>
              <Text style={s.modalTitle}>Devis reçus</Text>
              <Text style={s.modalSub}>{demandeSelectionnee?.titre}</Text>
            </View>
            <TouchableOpacity onPress={() => { setModal(null); setSelId(null) }} style={s.closeBtn}>
              <Text style={s.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.modalBody}>
            {!demandeSelectionnee?.devis?.length ? (
              <Empty icon="📭" title="Aucun devis reçu" sub="Les artisans vous contacteront bientôt"/>
            ) : (
              demandeSelectionnee.devis.map(dv => (
                <Card key={dv.id} style={[s.devisCard, {
                  borderLeftColor: dv.statut === 'accepte' ? C.green : dv.statut === 'refuse' ? C.red : C.gold
                }]}>
                  <View style={s.devisHead}>
                    <View>
                      <Text style={s.devisArtisan}>{dv.artisan_nom}</Text>
                      <Text style={s.devisMetier}>{dv.artisan_metier || ''}</Text>
                    </View>
                    <Badge statut={dv.statut}/>
                  </View>
                  <Text style={s.devisDesc}>{dv.description}</Text>
                  <View style={s.devisMontantRow}>
                    <Text style={s.devisMontant}>{Number(dv.montant).toLocaleString('fr-FR')} FCFA</Text>
                    <Text style={s.devisDelai}>⏱ {dv.delai_jours} jour{dv.delai_jours > 1 ? 's' : ''}</Text>
                  </View>
                  {dv.artisan_tel && <Text style={s.devisTel}>📞 {dv.artisan_tel}</Text>}
                  {dv.statut === 'en_attente' && demandeSelectionnee.statut === 'en_attente' && (
                    <View style={s.devisActions}>
                      <TouchableOpacity style={s.btnAcc} onPress={() => accepterMut.mutate({ demandeId: demandeSelectionnee.id, devisId: dv.id })}>
                        <Text style={s.btnAccTxt}>✅ Accepter</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={s.btnRef} onPress={() => refuserMut.mutate({ demandeId: demandeSelectionnee.id, devisId: dv.id })}>
                        <Text style={s.btnRefTxt}>❌ Refuser</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </Card>
              ))
            )}
            {demandeSelectionnee?.statut === 'en_attente' && (
              <TouchableOpacity style={s.btnSuppDemande} onPress={() => setShowConfirm(demandeSelectionnee.id)}>
                <Text style={s.btnSuppDemandeTxt}>🗑️ Supprimer cette demande</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* ── MODAL CONFIRMATION SUPPRESSION ── */}
      <Modal visible={!!showConfirm} transparent animationType="fade">
        <View style={s.overlay}>
          <View style={s.confirmBox}>
            <Text style={{ fontSize: 36, textAlign: 'center', marginBottom: 8 }}>🗑️</Text>
            <Text style={s.confirmTitle}>Supprimer la demande</Text>
            <Text style={s.confirmSub}>Cette action est irréversible.</Text>
            <View style={s.confirmBtns}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setShowConfirm(null)}>
                <Text style={s.cancelTxt}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.deleteBtn} onPress={() => { supprimerMut.mutate(showConfirm); setModal(null); setSelId(null) }}>
                <Text style={s.deleteTxt}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  headerTitle: { fontSize: F.xl, fontWeight: '800', color: C.black },
  headerSub: { fontSize: F.xs, color: C.gray },
  addBtn: { backgroundColor: C.gold, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnTxt: { color: C.white, fontWeight: '700', fontSize: F.sm },
  list: { padding: 16, paddingBottom: 40 },

  dCard: { padding: 0, overflow: 'hidden', marginBottom: 12 },
  dBar: { height: 4 },
  dBody: { padding: 14 },
  dHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  dTitre: { fontSize: F.base, fontWeight: '700', color: C.black },
  dMeta: { fontSize: F.xs, color: C.gray, marginTop: 2 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tag: { backgroundColor: C.goldLight, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  tagTxt: { fontSize: 10, color: C.goldDark, fontWeight: '600' },
  btnsRow: { flexDirection: 'row', gap: 8 },
  btnDetails: { flex: 1, backgroundColor: C.grayLight, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  btnDetailsTxt: { fontSize: F.xs, fontWeight: '600', color: C.black },
  btnPayer: { flex: 1, backgroundColor: C.green, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  btnPayerTxt: { fontSize: F.xs, fontWeight: '700', color: C.white },
  btnEvaluer: { flex: 1, backgroundColor: C.gold, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  btnEvaluerTxt: { fontSize: F.xs, fontWeight: '700', color: C.white },
  btnSupp: { width: 40, backgroundColor: C.redLight, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  modal: { flex: 1, backgroundColor: C.white },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  modalTitle: { fontSize: F.xl, fontWeight: '700', color: C.black },
  modalSub: { fontSize: F.xs, color: C.gray, marginTop: 2, maxWidth: 260 },
  closeBtn: { padding: 4 },
  closeTxt: { fontSize: 20, color: C.gray },
  modalBody: { padding: 16, paddingBottom: 40 },

  fieldLbl: { fontSize: F.sm, fontWeight: '600', color: C.black, marginBottom: 7, marginTop: 12 },
  inp: { borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: F.base, color: C.black, backgroundColor: C.white },
  catChip: { borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, backgroundColor: C.white },
  catChipOn: { borderColor: C.gold, backgroundColor: C.goldLight },
  catChipTxt: { fontSize: F.xs, color: C.gray, fontWeight: '600' },
  urgRow: { flexDirection: 'row', gap: 8 },
  urgBtn: { flex: 1, borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  urgBtnOn: { backgroundColor: C.black, borderColor: C.black },
  urgBtnTxt: { fontSize: 10, fontWeight: '600', color: C.gray },

  devisCard: { borderLeftWidth: 4, marginBottom: 12 },
  devisHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  devisArtisan: { fontSize: F.base, fontWeight: '700', color: C.black },
  devisMetier: { fontSize: F.xs, color: C.gray },
  devisDesc: { fontSize: F.sm, color: C.black, marginBottom: 8, lineHeight: 20 },
  devisMontantRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  devisMontant: { fontSize: F.lg, fontWeight: '800', color: C.gold },
  devisDelai: { fontSize: F.sm, color: C.gray },
  devisTel: { fontSize: F.xs, color: C.gray, marginTop: 6 },
  devisActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btnAcc: { flex: 1, backgroundColor: C.green, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  btnAccTxt: { color: C.white, fontWeight: '700', fontSize: F.sm },
  btnRef: { flex: 1, backgroundColor: C.redLight, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  btnRefTxt: { color: C.red, fontWeight: '700', fontSize: F.sm },
  btnSuppDemande: { marginTop: 8, borderWidth: 1.5, borderColor: C.red, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  btnSuppDemandeTxt: { color: C.red, fontWeight: '600', fontSize: F.sm },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  confirmBox: { backgroundColor: C.white, borderRadius: 20, padding: 24, width: '100%', maxWidth: 320 },
  confirmTitle: { fontSize: F.xl, fontWeight: '700', color: C.black, textAlign: 'center', marginBottom: 6 },
  confirmSub: { fontSize: F.sm, color: C.gray, textAlign: 'center', marginBottom: 20 },
  confirmBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, backgroundColor: C.grayLight, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  cancelTxt: { fontWeight: '600', color: C.black, fontSize: F.sm },
  deleteBtn: { flex: 1, backgroundColor: C.red, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  deleteTxt: { fontWeight: '700', color: C.white, fontSize: F.sm },
})
