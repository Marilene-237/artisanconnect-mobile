import React from 'react'
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, TextInput, Image,
} from 'react-native'
import { COLORS, SHADOWS, FONTS } from '../utils/theme'

// ── Bouton principal ──────────────────────────────────────────────
export function Button({ title, onPress, loading, disabled, variant = 'primary', style }) {
  const bg = variant === 'primary'   ? COLORS.gold
           : variant === 'secondary' ? COLORS.white
           : variant === 'danger'    ? COLORS.red
           : COLORS.gold

  const textColor = variant === 'secondary' ? COLORS.black : COLORS.white

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.btn, { backgroundColor: bg }, variant === 'secondary' && styles.btnSecondary, disabled && styles.btnDisabled, style]}
      activeOpacity={0.8}>
      {loading
        ? <ActivityIndicator color={textColor} size="small"/>
        : <Text style={[styles.btnText, { color: textColor }]}>{title}</Text>
      }
    </TouchableOpacity>
  )
}

// ── Card ──────────────────────────────────────────────────────────
export function Card({ children, style }) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  )
}

// ── Input ─────────────────────────────────────────────────────────
export function Input({ label, error, style, ...props }) {
  return (
    <View style={[styles.inputWrapper, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={COLORS.gray}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  )
}

// ── Badge statut ──────────────────────────────────────────────────
export function Badge({ statut }) {
  const map = {
    en_attente: { label: 'En attente', bg: COLORS.amberLight,  text: COLORS.amber },
    en_cours:   { label: 'En cours',   bg: COLORS.blueLight,   text: COLORS.blue  },
    termine:    { label: 'Terminé',    bg: COLORS.greenLight,  text: COLORS.green },
    accepte:    { label: 'Accepté',    bg: COLORS.greenLight,  text: COLORS.green },
    refuse:     { label: 'Refusé',     bg: COLORS.redLight,    text: COLORS.red   },
    annulee:    { label: 'Annulée',    bg: COLORS.grayLight,   text: COLORS.gray  },
  }
  const s = map[statut] || { label: statut, bg: COLORS.grayLight, text: COLORS.gray }
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.text }]}>{s.label}</Text>
    </View>
  )
}

// ── Avatar ────────────────────────────────────────────────────────
export function Avatar({ nom, photo, size = 44 }) {
  if (photo) {
    return <Image source={{ uri: photo }} style={[styles.avatar, { width: size, height: size, borderRadius: size/2 }]}/>
  }
  return (
    <View style={[styles.avatarFallback, { width: size, height: size, borderRadius: size/2 }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>
        {nom?.charAt(0)?.toUpperCase() || '?'}
      </Text>
    </View>
  )
}

// ── Loading screen ────────────────────────────────────────────────
export function LoadingScreen() {
  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator size="large" color={COLORS.gold}/>
      <Text style={styles.loadingText}>Chargement…</Text>
    </View>
  )
}

// ── Empty state ───────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, subtitle, action, actionLabel }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
      {action && actionLabel && (
        <Button title={actionLabel} onPress={action} style={{ marginTop: 16, paddingHorizontal: 24 }}/>
      )}
    </View>
  )
}

// ── Header screen ─────────────────────────────────────────────────
export function ScreenHeader({ title, subtitle, onBack, rightAction }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightAction && <View>{rightAction}</View>}
    </View>
  )
}

const styles = StyleSheet.create({
  // Button
  btn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...SHADOWS.sm,
  },
  btnSecondary: {
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { fontSize: FONTS.size.base, fontWeight: '700' },

  // Card
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.sm,
  },

  // Input
  inputWrapper: { marginBottom: 14 },
  inputLabel: {
    fontSize: FONTS.size.sm,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: FONTS.size.base,
    color: COLORS.black,
    backgroundColor: COLORS.white,
  },
  inputError: { borderColor: COLORS.red },
  errorText: { color: COLORS.red, fontSize: FONTS.size.xs, marginTop: 4 },

  // Badge
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: FONTS.size.xs, fontWeight: '700' },

  // Avatar
  avatar: { resizeMode: 'cover' },
  avatarFallback: {
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontWeight: '700' },

  // Loading
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  loadingText: { marginTop: 12, color: COLORS.gray, fontSize: FONTS.size.sm },

  // Empty
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: FONTS.size.lg, fontWeight: '700', color: COLORS.black, textAlign: 'center' },
  emptySubtitle: { fontSize: FONTS.size.sm, color: COLORS.gray, textAlign: 'center', marginTop: 6 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayBorder,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { padding: 8, borderRadius: 10, backgroundColor: COLORS.grayLight },
  backIcon: { fontSize: 18, color: COLORS.black },
  headerTitle: { fontSize: FONTS.size.lg, fontWeight: '700', color: COLORS.black },
  headerSubtitle: { fontSize: FONTS.size.xs, color: COLORS.gray, marginTop: 2 },
})
