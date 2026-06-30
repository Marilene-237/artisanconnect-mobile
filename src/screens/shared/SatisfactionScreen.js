import React, { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native'
import { useMutation } from '@tanstack/react-query'
import { COLORS, FONTS } from '../../utils/theme'
import { Button } from '../../components/Common'
import api from '../../api/axios'

function Etoiles({ note, onChange }) {
  return (
    <View style={styles.stars}>
      {[1,2,3,4,5].map(i => (
        <TouchableOpacity key={i} onPress={() => onChange(i)}>
          <Text style={[styles.star, note >= i && styles.starActive]}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

export default function SatisfactionScreen({ route, navigation }) {
  const { devisId } = route.params
  const [etape, setEtape] = useState('choix')
  const [satisfaction, setSatisfaction] = useState('')
  const [note, setNote] = useState(0)
  const [commentaire, setCommentaire] = useState('')
  const [raison, setRaison] = useState('')

  const noterMut = useMutation({
    mutationFn: () => api.post('/avis', { artisan_id: route.params?.artisanId, devis_id: Number(devisId), note, satisfaction, commentaire: commentaire || null }),
    onSuccess: () => satisfaction === 'insatisfait' ? setEtape('litige') : setEtape('done'),
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  const litigeMut = useMutation({
    mutationFn: () => api.post('/litiges', { devis_id: Number(devisId), raison }),
    onSuccess: (res) => { Alert.alert('⚖️ Litige ouvert', 'L\'administrateur va arbitrer votre désaccord.'); navigation.goBack() },
    onError: err => Alert.alert('Erreur', err.response?.data?.detail || 'Erreur'),
  })

  if (etape === 'choix') return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.big}>🏠</Text>
      <Text style={styles.title}>Travail terminé !</Text>
      <Text style={styles.subtitle}>Êtes-vous satisfait du résultat ?</Text>
      <View style={styles.choixRow}>
        <TouchableOpacity style={[styles.choixCard, { borderColor: COLORS.green }]} onPress={() => { setSatisfaction('satisfait'); setEtape('noter') }}>
          <Text style={{ fontSize: 48 }}>😊</Text>
          <Text style={[styles.choixLabel, { color: COLORS.green }]}>Satisfait</Text>
          <Text style={styles.choixDesc}>Le travail est bien fait</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.choixCard, { borderColor: COLORS.red }]} onPress={() => { setSatisfaction('insatisfait'); setEtape('noter') }}>
          <Text style={{ fontSize: 48 }}>😞</Text>
          <Text style={[styles.choixLabel, { color: COLORS.red }]}>Insatisfait</Text>
          <Text style={styles.choixDesc}>Il y a un problème</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )

  if (etape === 'noter') return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Notez le travail</Text>
      <Text style={styles.subtitle}>Votre note sera visible par tous</Text>
      <Etoiles note={note} onChange={setNote}/>
      <Text style={styles.noteLabel}>
        {note === 0 ? 'Sélectionnez une note' : note === 1 ? '😡 Très mauvais' : note === 2 ? '😕 Mauvais' : note === 3 ? '😐 Moyen' : note === 4 ? '😊 Bien' : '🤩 Excellent !'}
      </Text>
      <Text style={styles.inputLabel}>Commentaire {satisfaction === 'insatisfait' ? '(recommandé)' : '(optionnel)'}</Text>
      <TextInput
        style={styles.textArea}
        value={commentaire}
        onChangeText={setCommentaire}
        placeholder="Décrivez votre expérience…"
        multiline
        numberOfLines={3}
        placeholderTextColor={COLORS.gray}
      />
      <Button title="Valider ma note" onPress={() => { if (note === 0) { Alert.alert('Erreur', 'Sélectionnez une note'); return }; noterMut.mutate() }} loading={noterMut.isPending} style={{ marginTop: 16 }}/>
      <Button title="Retour" onPress={() => setEtape('choix')} variant="secondary" style={{ marginTop: 8 }}/>
    </ScrollView>
  )

  if (etape === 'litige') return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={{ fontSize: 48, textAlign: 'center', marginBottom: 8 }}>⚖️</Text>
      <Text style={styles.title}>Ouvrir un litige</Text>
      <Text style={styles.subtitle}>Expliquez votre problème — l'admin arbitrera</Text>
      <Text style={styles.inputLabel}>Décrivez votre problème *</Text>
      <TextInput
        style={styles.textArea}
        value={raison}
        onChangeText={setRaison}
        placeholder="Ex: L'artisan n'a pas réparé correctement…"
        multiline
        numberOfLines={4}
        placeholderTextColor={COLORS.gray}
      />
      <Button title="⚖️ Ouvrir le litige" onPress={() => { if (!raison.trim()) { Alert.alert('Erreur', 'Décrivez votre problème'); return }; litigeMut.mutate() }} loading={litigeMut.isPending} style={{ marginTop: 16, backgroundColor: COLORS.red }}/>
      <Button title="Ignorer et terminer" onPress={() => setEtape('done')} variant="secondary" style={{ marginTop: 8 }}/>
    </ScrollView>
  )

  return (
    <View style={[styles.container, { justifyContent: 'center' }]}>
      <Text style={{ fontSize: 64, textAlign: 'center' }}>{satisfaction === 'satisfait' ? '🎉' : '👍'}</Text>
      <Text style={styles.title}>{satisfaction === 'satisfait' ? 'Merci pour votre avis !' : 'Avis enregistré'}</Text>
      <Button title="Retour à l'accueil" onPress={() => navigation.navigate('Home')} style={{ marginTop: 24 }}/>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: COLORS.white },
  big: { fontSize: 64, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: FONTS.size.xl, fontWeight: '800', color: COLORS.black, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: FONTS.size.sm, color: COLORS.gray, textAlign: 'center', marginBottom: 24 },
  choixRow: { flexDirection: 'row', gap: 14, marginTop: 8 },
  choixCard: { flex: 1, borderWidth: 2, borderRadius: 16, padding: 20, alignItems: 'center', backgroundColor: COLORS.white },
  choixLabel: { fontSize: FONTS.size.lg, fontWeight: '700', marginTop: 8 },
  choixDesc: { fontSize: FONTS.size.xs, color: COLORS.gray, textAlign: 'center', marginTop: 4 },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 16 },
  star: { fontSize: 44, color: COLORS.grayBorder },
  starActive: { color: COLORS.gold },
  noteLabel: { textAlign: 'center', color: COLORS.gray, marginBottom: 16, fontSize: FONTS.size.sm },
  inputLabel: { fontSize: FONTS.size.sm, fontWeight: '600', color: COLORS.black, marginBottom: 6 },
  textArea: { borderWidth: 1.5, borderColor: COLORS.grayBorder, borderRadius: 12, padding: 12, fontSize: FONTS.size.sm, color: COLORS.black, textAlignVertical: 'top', minHeight: 80 },
})
