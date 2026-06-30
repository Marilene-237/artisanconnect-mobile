import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
  ImageBackground,
} from 'react-native'
import { useAuth } from '../../context/AuthContext'
import { Btn } from '../../components/UI'
import { C, F, S } from '../../utils/theme'

export default function LoginScreen({ navigation }) {
  const { login } = useAuth()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [showPwd,  setShowPwd]  = useState(false)

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs')
      return
    }
    setLoading(true)
    try {
      await login(email.trim().toLowerCase(), password)
    } catch (err) {
      let msg = 'Email ou mot de passe incorrect'
      const detail = err.response?.data?.detail
      if (typeof detail === 'string'){
        msg = detail
      }else if (Array.isArray(detail)){
        msg = detail.map(e=> e.msg).join('\n')
      }
      Alert.alert('Connexion échouée', msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.white }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

        {/* Hero */}
        <View style={s.hero}>
          <View style={s.logoWrap}>
            <Text style={s.logoEmoji}>🔧</Text>
          </View>
          <Text style={s.appName}>ArtisanConnect</Text>
          <Text style={s.tagline}>La plateforme des artisans camerounais</Text>
        </View>

        {/* Formulaire */}
        <View style={s.form}>
          <Text style={s.formTitle}>Connexion</Text>
          <Text style={s.formSub}>Bienvenue ! Entrez vos identifiants</Text>

          {/* Email */}
          <View style={s.fieldWrap}>
            <Text style={s.label}>Adresse email</Text>
            <View style={s.inputRow}>
              <Text style={s.inputIcon}>✉️</Text>
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setEmail}
                placeholder="votre@email.com"
                placeholderTextColor={C.gray}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Mot de passe */}
          <View style={s.fieldWrap}>
            <Text style={s.label}>Mot de passe</Text>
            <View style={s.inputRow}>
              <Text style={s.inputIcon}>🔒</Text>
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={C.gray}
                secureTextEntry={!showPwd}
              />
              <TouchableOpacity onPress={() => setShowPwd(v => !v)} style={s.eyeBtn}>
                <Text>{showPwd ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={s.forgotTxt}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <Btn
            title="Se connecter"
            onPress={handleLogin}
            loading={loading}
            style={{ marginTop: 20 }}
          />

          <View style={s.dividerRow}>
            <View style={s.dividerLine}/>
            <Text style={s.dividerTxt}>ou</Text>
            <View style={s.dividerLine}/>
          </View>

          <Btn
            title="Créer un compte"
            onPress={() => navigation.navigate('Register')}
            variant="secondary"
          />
        </View>

        <Text style={s.version}>ArtisanConnect v1.0 — Cameroun 🇨🇲</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: C.white },
  hero: { backgroundColor: C.black, alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  logoWrap: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center',
    marginBottom: 14, ...S.shadowMd,
  },
  logoEmoji: { fontSize: 36 },
  appName: { fontSize: F['2xl'], fontWeight: '900', color: C.white, letterSpacing: 0.5 },
  tagline: { fontSize: F.sm, color: 'rgba(255,255,255,0.6)', marginTop: 6 },

  form: {
    backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    marginTop: -20, padding: 28, flex: 1,
  },
  formTitle: { fontSize: F['2xl'], fontWeight: '800', color: C.black },
  formSub: { fontSize: F.sm, color: C.gray, marginTop: 4, marginBottom: 24 },

  fieldWrap: { marginBottom: 16 },
  label: { fontSize: F.sm, fontWeight: '600', color: C.black, marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: C.grayBorder, borderRadius: 12,
    paddingHorizontal: 12, backgroundColor: C.white,
  },
  inputIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, paddingVertical: 13, fontSize: F.base, color: C.black },
  eyeBtn: { padding: 4 },

  forgotTxt: { fontSize: F.sm, color: C.gold, fontWeight: '600', textAlign: 'right', marginBottom: 4 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: C.grayBorder },
  dividerTxt: { fontSize: F.sm, color: C.gray },

  version: { textAlign: 'center', fontSize: F.xs, color: C.gray, marginVertical: 20 },
})
