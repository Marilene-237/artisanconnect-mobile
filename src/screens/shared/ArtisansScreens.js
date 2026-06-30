import React, { useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, ScrollView, Image, RefreshControl,
} from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { Card, Badge, Loading, Empty, Stars, Avatar } from '../../components/UI'
import { C, F, S } from '../../utils/theme'
import { mediaUrl } from '../../api/axios'
import api from '../../api/axios'

const METIER_ICONS = {
  plomberie:'🔧',electricite:'⚡',maçonnerie:'🏗️',menuiserie:'🪚',
  peinture:'🎨',climatisation:'❄️',serrurerie:'🔩',carrelage:'🪣',
  toiture:'🏠',jardinage:'🌿',soudure:'🔥',informatique:'💻',
  mecanique:'⚙️',couture:'🧵',coiffure:'✂️',
}
function getIcon(metier) {
  if (!metier) return '🔨'
  const m = metier.toLowerCase()
  return Object.entries(METIER_ICONS).find(([k]) => m.includes(k))?.[1] || '🔨'
}

// ── Liste des artisans ────────────────────────────────────────────
export function ArtisansListScreen({ navigation }) {
  const [search, setSearch] = useState('')
  const [metier, setMetier] = useState('')

  const { data: artisans = [], isLoading, refetch, isFetching } = useQuery({
    queryKey: ['artisans', search, metier],
    queryFn:  () => api.get('/artisans', { params: { search, metier } }).then(r => r.data),
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['artisan-categories'],
    queryFn:  () => api.get('/artisans/categories').then(r => r.data),
  })

  const renderArtisan = ({ item: a }) => (
    <Card onPress={() => navigation.navigate('ArtisanDetail', { artisanId: a.id })} style={s.artCard}>
      <View style={s.artRow}>
        <Avatar nom={a.nom} photo={a.photo ? mediaUrl(a.photo) : null} size={52}/>
        <View style={s.artInfo}>
          <Text style={s.artNom}>{a.nom}</Text>
          <Text style={s.artMetier}>{getIcon(a.metier)} {a.metier || 'Artisan'}</Text>
          {a.ville && <Text style={s.artVille}>📍 {a.ville}</Text>}
        </View>
        <View style={s.artRight}>
          {a.note_moyenne > 0 && (
            <View style={s.noteRow}>
              <Text style={s.noteVal}>{Number(a.note_moyenne).toFixed(1)}</Text>
              <Text style={{ color: C.gold, fontSize: 12 }}>★</Text>
            </View>
          )}
          <Text style={s.artArrow}>›</Text>
        </View>
      </View>
    </Card>
  )

  return (
    <View style={s.container}>
      {/* Header + recherche */}
      <View style={s.header}>
        <Text style={s.title}>Trouver un artisan</Text>
        <View style={s.searchRow}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Nom, métier…"
            placeholderTextColor={C.gray}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: C.gray, fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        {/* Filtres métier */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filtersScroll}>
          <TouchableOpacity style={[s.filter, !metier && s.filterOn]} onPress={() => setMetier('')}>
            <Text style={[s.filterTxt, !metier && s.filterOnTxt]}>Tous</Text>
          </TouchableOpacity>
          {categories.slice(0, 10).map(cat => (
            <TouchableOpacity key={cat} style={[s.filter, metier === cat && s.filterOn]} onPress={() => setMetier(metier === cat ? '' : cat)}>
              <Text style={[s.filterTxt, metier === cat && s.filterOnTxt]}>{getIcon(cat)} {cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? <Loading/> : (
        <FlatList
          data={artisans}
          keyExtractor={a => String(a.id)}
          renderItem={renderArtisan}
          contentContainerStyle={s.list}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={C.gold}/>}
          ListEmptyComponent={<Empty icon="🔍" title="Aucun artisan trouvé" sub="Essayez avec un autre terme de recherche"/>}
        />
      )}
    </View>
  )
}

// ── Détail artisan ────────────────────────────────────────────────
export function ArtisanDetailScreen({ route, navigation }) {
  const { artisanId } = route.params

  const { data: artisan, isLoading } = useQuery({
    queryKey: ['artisan', artisanId],
    queryFn:  () => api.get(`/artisans/${artisanId}`).then(r => r.data),
  })

  const { data: tarifs = [] } = useQuery({
    queryKey: ['artisan-tarifs', artisanId],
    queryFn:  () => api.get(`/tarifs/artisan/${artisanId}`).then(r => r.data),
  })

  const { data: prestations = [] } = useQuery({
    queryKey: ['artisan-prestations', artisanId],
    queryFn:  () => api.get(`/artisans/${artisanId}/prestations`).then(r => r.data),
  })

  if (isLoading) return <Loading/>

  return (
    <ScrollView style={s.container} contentContainerStyle={s.detailContent}>
      {/* Header artisan */}
      <View style={s.detailHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={s.detailHero}>
          <Avatar nom={artisan?.nom} photo={artisan?.photo ? mediaUrl(artisan.photo) : null} size={80}/>
          <Text style={s.detailNom}>{artisan?.nom}</Text>
          <Text style={s.detailMetier}>{getIcon(artisan?.metier)} {artisan?.metier}</Text>
          {artisan?.note_moyenne > 0 && (
            <View style={s.detailNote}>
              <Stars note={Math.round(artisan.note_moyenne)} size={18}/>
              <Text style={s.detailNoteTxt}>({artisan.note_moyenne?.toFixed(1)}) · {artisan.nb_avis || 0} avis</Text>
            </View>
          )}
          {artisan?.ville && <Text style={s.detailVille}>📍 {artisan.ville}</Text>}
        </View>
      </View>

      {/* Contacter */}
      <View style={s.contactRow}>
        {artisan?.telephone && (
          <TouchableOpacity style={s.contactBtn}>
            <Text style={s.contactBtnTxt}>📞 Appeler</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[s.contactBtn, { backgroundColor: C.gold }]}
          onPress={() => navigation.navigate('Messages', { screen: 'Conversation', params: { userId: artisanId, nom: artisan?.nom } })}>
          <Text style={[s.contactBtnTxt, { color: C.white }]}>💬 Envoyer un message</Text>
        </TouchableOpacity>
      </View>

      {/* Tarifs */}
      {tarifs.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>💰 Tarifs</Text>
          {tarifs.map(t => (
            <View key={t.id} style={s.tarifRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.tarifProb}>{t.probleme}</Text>
                {t.description && <Text style={s.tarifDesc}>{t.description}</Text>}
              </View>
              <Text style={s.tarifPrix}>
                {t.tarif_min && t.tarif_max
                  ? `${t.tarif_min.toLocaleString()} – ${t.tarif_max.toLocaleString()} FCFA`
                  : t.tarif_min ? `dès ${t.tarif_min.toLocaleString()} FCFA`
                  : '—'
                }
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Prestations */}
      {prestations.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>📸 Réalisations</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {prestations.map(p => (
              <Image key={p.id} source={{ uri: mediaUrl(p.photo_url) }}
                style={s.prestImg} resizeMode="cover"/>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Avis */}
      {artisan?.avis?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>⭐ Avis clients</Text>
          {artisan.avis.slice(0, 5).map((av, i) => (
            <View key={i} style={s.avisCard}>
              <View style={s.avisHead}>
                <Text style={s.avisAuteur}>{av.auteur_nom}</Text>
                <Stars note={av.note} size={14}/>
              </View>
              {av.commentaire && <Text style={s.avisComm}>{av.commentaire}</Text>}
              <Text style={s.avisDate}>{new Date(av.date_avis).toLocaleDateString('fr-FR')}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.white, padding: 16, borderBottomWidth: 1, borderBottomColor: C.grayBorder },
  title: { fontSize: F.xl, fontWeight: '800', color: C.black, marginBottom: 12 },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.grayLight, borderRadius: 12, paddingHorizontal: 12, marginBottom: 10 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: F.base, color: C.black },
  filtersScroll: { marginBottom: 4 },
  filter: { borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, backgroundColor: C.white },
  filterOn: { borderColor: C.gold, backgroundColor: C.goldLight },
  filterTxt: { fontSize: F.xs, color: C.gray, fontWeight: '600' },
  filterOnTxt: { color: C.goldDark },
  list: { padding: 16, paddingBottom: 40 },
  artCard: { marginBottom: 10 },
  artRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  artInfo: { flex: 1 },
  artNom: { fontSize: F.base, fontWeight: '700', color: C.black },
  artMetier: { fontSize: F.sm, color: C.gray, marginTop: 2 },
  artVille: { fontSize: F.xs, color: C.gray, marginTop: 2 },
  artRight: { alignItems: 'flex-end', gap: 4 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  noteVal: { fontSize: F.sm, fontWeight: '700', color: C.black },
  artArrow: { fontSize: 22, color: C.gray },

  detailContent: { paddingBottom: 40 },
  detailHeader: { backgroundColor: C.black, paddingTop: 16 },
  backBtn: { marginLeft: 16, marginBottom: 8 },
  backArrow: { color: C.white, fontSize: 20 },
  detailHero: { alignItems: 'center', paddingVertical: 20, paddingHorizontal: 16 },
  detailNom: { fontSize: F['2xl'], fontWeight: '800', color: C.white, marginTop: 10 },
  detailMetier: { fontSize: F.base, color: C.gold, marginTop: 4, fontWeight: '600' },
  detailNote: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  detailNoteTxt: { color: 'rgba(255,255,255,0.7)', fontSize: F.sm },
  detailVille: { color: 'rgba(255,255,255,0.6)', fontSize: F.sm, marginTop: 4 },
  contactRow: { flexDirection: 'row', gap: 10, padding: 16 },
  contactBtn: { flex: 1, borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12, paddingVertical: 12, alignItems: 'center', backgroundColor: C.white },
  contactBtnTxt: { fontSize: F.sm, fontWeight: '600', color: C.black },
  section: { padding: 16, borderTopWidth: 1, borderTopColor: C.grayBorder },
  sectionTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, marginBottom: 12 },
  tarifRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.grayLight },
  tarifProb: { fontSize: F.sm, fontWeight: '600', color: C.black },
  tarifDesc: { fontSize: F.xs, color: C.gray, marginTop: 2 },
  tarifPrix: { fontSize: F.sm, fontWeight: '700', color: C.gold },
  prestImg: { width: 120, height: 120, borderRadius: 12, marginRight: 8 },
  avisCard: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.grayLight },
  avisHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  avisAuteur: { fontSize: F.sm, fontWeight: '700', color: C.black },
  avisComm: { fontSize: F.sm, color: C.black, lineHeight: 20 },
  avisDate: { fontSize: F.xs, color: C.gray, marginTop: 4 },
})
