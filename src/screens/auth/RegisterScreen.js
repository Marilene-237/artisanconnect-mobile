import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native'
import api from '../../api/axios'
import { Btn } from '../../components/UI'
import { C, F } from '../../utils/theme'

const METIERS = ['Plombier','Électricien','Maçon','Menuisier','Peintre','Carreleur',
  'Couturier','Mécanicien','Soudeur','Informaticien','Jardinier','Serrurier',
  'Charpentier','Couvreur','Climatiseur','Déménageur','Nettoyeur','Autre']

export default function RegisterScreen({ navigation }) {
  const [step,    setStep]    = useState(1) // 1=rôle, 2=infos
  const [role,    setRole]    = useState('')
  const [form,    setForm]    = useState({ nom:'', email:'', password:'', telephone:'', metier:'' })
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleRegister = async () => {
    if (!form.nom.trim() || !form.email.trim() || !form.password.trim()) {
      Alert.alert('Champs requis', 'Nom, email et mot de passe sont obligatoires')
      return
    }
    if (role === 'artisan' && !form.metier.trim()) {
      Alert.alert('Métier requis', 'Indiquez votre métier')
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/register', {
        nom: form.nom.trim(), email: form.email.trim().toLowerCase(),
        password: form.password, telephone: form.telephone.trim(),
        role, metier: form.metier.trim() || null,
      })
      Alert.alert('✅ Compte créé !',
        role === 'artisan'
          ? 'Votre compte artisan sera activé par un administrateur sous peu.'
          : 'Vous pouvez maintenant vous connecter.',
        [{ text: 'Se connecter', onPress: () => navigation.replace('Login') }]
      )
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.detail || 'Erreur lors de la création du compte')
    } finally {
      setLoading(false)
    }
  }

  // Étape 1 — Choix du rôle
  if (step === 1) return (
    <View style={s.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={s.back}>
        <Text style={s.backTxt}>← Retour</Text>
      </TouchableOpacity>
      <Text style={s.title}>Créer un compte</Text>
      <Text style={s.sub}>Qui êtes-vous ?</Text>
      <View style={s.rolesWrap}>
        <TouchableOpacity
          style={[s.roleCard, role === 'particulier' && s.roleCardActive]}
          onPress={() => setRole('particulier')}>
          <Text style={s.roleEmoji}>🏠</Text>
          <Text style={s.roleTitle}>Particulier</Text>
          <Text style={s.roleDesc}>Je recherche des artisans pour mes travaux</Text>
          {role === 'particulier' && <View style={s.roleCheck}><Text style={{ color: C.white, fontSize: 12 }}>✓</Text></View>}
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.roleCard, role === 'artisan' && s.roleCardActive]}
          onPress={() => setRole('artisan')}>
          <Text style={s.roleEmoji}>🔧</Text>
          <Text style={s.roleTitle}>Artisan</Text>
          <Text style={s.roleDesc}>Je propose mes services et compétences</Text>
          {role === 'artisan' && <View style={s.roleCheck}><Text style={{ color: C.white, fontSize: 12 }}>✓</Text></View>}
        </TouchableOpacity>
      </View>
      <Btn title="Continuer →" onPress={() => { if (!role) { Alert.alert('Choisissez votre rôle'); return }; setStep(2) }} style={{ marginTop: 16 }}/>
    </View>
  )

  // Étape 2 — Informations
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.white }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll2} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => setStep(1)} style={s.back}>
          <Text style={s.backTxt}>← Changer de rôle</Text>
        </TouchableOpacity>
        <Text style={s.title}>Vos informations</Text>
        <View style={s.roleBadge}>
          <Text style={s.roleBadgeTxt}>{role === 'artisan' ? '🔧 Artisan' : '🏠 Particulier'}</Text>
        </View>

        {[
          { key: 'nom',       label: 'Nom complet *',     placeholder: 'Jean Dupont',         icon: '👤' },
          { key: 'email',     label: 'Email *',            placeholder: 'jean@example.com',    icon: '✉️', kb: 'email-address', cap: 'none' },
          { key: 'telephone', label: 'Téléphone',          placeholder: '6XX XXX XXX',         icon: '📱', kb: 'phone-pad' },
        ].map(f => (
          <View key={f.key} style={s.field}>
            <Text style={s.label}>{f.label}</Text>
            <View style={s.inputRow}>
              <Text style={s.ico}>{f.icon}</Text>
              <TextInput
                style={s.input}
                value={form[f.key]}
                onChangeText={v => set(f.key, v)}
                placeholder={f.placeholder}
                placeholderTextColor={C.gray}
                keyboardType={f.kb || 'default'}
                autoCapitalize={f.cap || 'words'}
              />
            </View>
          </View>
        ))}

        <View style={s.field}>
          <Text style={s.label}>Mot de passe *</Text>
          <View style={s.inputRow}>
            <Text style={s.ico}>🔒</Text>
            <TextInput
              style={s.input}
              value={form.password}
              onChangeText={v => set('password', v)}
              placeholder="Minimum 6 caractères"
              placeholderTextColor={C.gray}
              secureTextEntry={!showPwd}
            />
            <TouchableOpacity onPress={() => setShowPwd(v => !v)}>
              <Text>{showPwd ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {role === 'artisan' && (
          <View style={s.field}>
            <Text style={s.label}>Votre métier *</Text>
            <View style={s.inputRow}>
              <Text style={s.ico}>🔨</Text>
              <TextInput
                style={s.input}
                value={form.metier}
                onChangeText={v => set('metier', v)}
                placeholder="Plombier, Électricien…"
                placeholderTextColor={C.gray}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              {METIERS.map(m => (
                <TouchableOpacity key={m} onPress={() => set('metier', m)}
                  style={[s.chip, form.metier === m && s.chipActive]}>
                  <Text style={[s.chipTxt, form.metier === m && s.chipTxtActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {role === 'artisan' && (
          <View style={s.infoBox}>
            <Text style={s.infoTxt}>ℹ️  Votre compte sera activé par un administrateur avant que vous puissiez recevoir des demandes.</Text>
          </View>
        )}

        <Btn title="Créer mon compte" onPress={handleRegister} loading={loading} style={{ marginTop: 8, marginBottom: 40 }}/>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.white, padding: 24 },
  scroll2: { padding: 24 },
  back: { marginBottom: 16 },
  backTxt: { fontSize: F.sm, color: C.gold, fontWeight: '600' },
  title: { fontSize: F['2xl'], fontWeight: '800', color: C.black, marginBottom: 6 },
  sub: { fontSize: F.base, color: C.gray, marginBottom: 28 },
  rolesWrap: { gap: 14 },
  roleCard: {
    borderWidth: 2, borderColor: C.grayBorder, borderRadius: 16,
    padding: 20, position: 'relative',
  },
  roleCardActive: { borderColor: C.gold, backgroundColor: C.goldLight },
  roleEmoji: { fontSize: 36, marginBottom: 8 },
  roleTitle: { fontSize: F.lg, fontWeight: '700', color: C.black },
  roleDesc: { fontSize: F.sm, color: C.gray, marginTop: 4 },
  roleCheck: { position: 'absolute', top: 12, right: 12, width: 24, height: 24, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  roleBadge: { alignSelf: 'flex-start', backgroundColor: C.goldLight, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 20 },
  roleBadgeTxt: { fontSize: F.sm, color: C.goldDark, fontWeight: '700' },
  field: { marginBottom: 14 },
  label: { fontSize: F.sm, fontWeight: '600', color: C.black, marginBottom: 7 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12, paddingHorizontal: 12 },
  ico: { fontSize: 15, marginRight: 8 },
  input: { flex: 1, paddingVertical: 13, fontSize: F.base, color: C.black },
  chip: { borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  chipActive: { borderColor: C.gold, backgroundColor: C.goldLight },
  chipTxt: { fontSize: F.xs, color: C.gray, fontWeight: '600' },
  chipTxtActive: { color: C.goldDark },
  infoBox: { backgroundColor: C.amberLight, borderRadius: 12, padding: 14, marginBottom: 16 },
  infoTxt: { fontSize: F.xs, color: C.amber, lineHeight: 18 },
})
