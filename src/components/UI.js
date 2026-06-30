import React from 'react'
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, Image, ScrollView,
} from 'react-native'
import { C, S, F } from '../utils/theme'

// ─────────────────────────────────────────────────────────────────
// BOUTON
// ─────────────────────────────────────────────────────────────────
export function Btn({ title, onPress, loading, disabled, variant = 'primary', style, icon }) {
  const bg = variant === 'primary'   ? C.gold
           : variant === 'danger'    ? C.red
           : variant === 'green'     ? C.green
           : C.white
  const txtColor = variant === 'secondary' ? C.black : C.white

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[styles.btn, { backgroundColor: bg },
              variant === 'secondary' && styles.btnSec,
              (disabled || loading) && styles.btnDis, style]}>
      {loading
        ? <ActivityIndicator color={txtColor} size="small"/>
        : <Text style={[styles.btnTxt, { color: txtColor }]}>
            {icon ? `${icon}  ` : ''}{title}
          </Text>
      }
    </TouchableOpacity>
  )
}

// ─────────────────────────────────────────────────────────────────
// CARTE
// ─────────────────────────────────────────────────────────────────
export function Card({ children, style, onPress }) {
  if (onPress) return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.card, style]}>
      {children}
    </TouchableOpacity>
  )
  return <View style={[styles.card, style]}>{children}</View>
}

// ─────────────────────────────────────────────────────────────────
// BADGE STATUT
// ─────────────────────────────────────────────────────────────────
export function Badge({ statut }) {
  const map = {
    en_attente:  { label: 'En attente', bg: C.amberLight,  txt: C.amber  },
    en_cours:    { label: 'En cours',   bg: C.blueLight,   txt: C.blue   },
    termine:     { label: 'Terminé',    bg: C.greenLight,  txt: C.green  },
    accepte:     { label: 'Accepté',    bg: C.greenLight,  txt: C.green  },
    refuse:      { label: 'Refusé',     bg: C.redLight,    txt: C.red    },
    annulee:     { label: 'Annulée',    bg: C.grayLight,   txt: C.gray   },
    tres_urgent: { label: 'Très urgent',bg: C.redLight,    txt: C.red    },
    urgent:      { label: 'Urgent',     bg: C.amberLight,  txt: C.amber  },
    normal:      { label: 'Normal',     bg: C.grayLight,   txt: C.gray   },
    ouvert:      { label: 'Ouvert',     bg: C.redLight,    txt: C.red    },
    resolu:      { label: 'Résolu',     bg: C.greenLight,  txt: C.green  },
  }
  const s = map[statut] || { label: statut, bg: C.grayLight, txt: C.gray }
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeTxt, { color: s.txt }]}>{s.label}</Text>
    </View>
  )
}

// ─────────────────────────────────────────────────────────────────
// AVATAR
// ─────────────────────────────────────────────────────────────────
export function Avatar({ nom, photo, size = 44 }) {
  if (photo) return (
    <Image source={{ uri: photo }} style={{ width: size, height: size, borderRadius: size / 2 }}/>
  )
  return (
    <View style={[styles.avatarBox, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={{ color: C.white, fontWeight: '700', fontSize: size * 0.4 }}>
        {nom?.charAt(0)?.toUpperCase() || '?'}
      </Text>
    </View>
  )
}

// ─────────────────────────────────────────────────────────────────
// HEADER ÉCRAN
// ─────────────────────────────────────────────────────────────────
export function ScreenHeader({ title, subtitle, onBack, right }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          {subtitle ? <Text style={styles.headerSub}>{subtitle}</Text> : null}
        </View>
      </View>
      {right || null}
    </View>
  )
}

// ─────────────────────────────────────────────────────────────────
// CHARGEMENT
// ─────────────────────────────────────────────────────────────────
export function Loading({ text = 'Chargement…' }) {
  return (
    <View style={styles.loadBox}>
      <ActivityIndicator size="large" color={C.gold}/>
      <Text style={styles.loadTxt}>{text}</Text>
    </View>
  )
}

// ─────────────────────────────────────────────────────────────────
// ÉTAT VIDE
// ─────────────────────────────────────────────────────────────────
export function Empty({ icon = '📭', title, sub, btnLabel, onBtn }) {
  return (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {sub ? <Text style={styles.emptySub}>{sub}</Text> : null}
      {onBtn && btnLabel && <Btn title={btnLabel} onPress={onBtn} style={{ marginTop: 16, paddingHorizontal: 24 }}/>}
    </View>
  )
}

// ─────────────────────────────────────────────────────────────────
// ÉTOILES
// ─────────────────────────────────────────────────────────────────
export function Stars({ note, size = 20, onPress }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1,2,3,4,5].map(i => (
        <TouchableOpacity key={i} onPress={() => onPress?.(i)} disabled={!onPress}>
          <Text style={{ fontSize: size, color: note >= i ? C.gold : C.grayBorder }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

// ─────────────────────────────────────────────────────────────────
// SÉPARATEUR
// ─────────────────────────────────────────────────────────────────
export function Divider() {
  return <View style={{ height: 1, backgroundColor: C.grayBorder, marginVertical: 12 }}/>
}

// ─────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14, paddingHorizontal: 20,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    ...S.shadow,
  },
  btnSec: { borderWidth: 1.5, borderColor: C.grayBorder },
  btnDis: { opacity: 0.5 },
  btnTxt: { fontSize: F.base, fontWeight: '700' },

  card: {
    backgroundColor: C.white, borderRadius: 16,
    padding: 16, marginBottom: 12, ...S.shadow,
  },

  badge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, alignSelf: 'flex-start',
  },
  badgeTxt: { fontSize: F.xs, fontWeight: '700' },

  avatarBox: {
    backgroundColor: C.gold,
    alignItems: 'center', justifyContent: 'center',
  },

  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: C.white,
    borderBottomWidth: 1, borderBottomColor: C.grayBorder,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: C.grayLight,
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 18, color: C.black },
  headerTitle: { fontSize: F.lg, fontWeight: '800', color: C.black },
  headerSub: { fontSize: F.xs, color: C.gray, marginTop: 1 },

  loadBox: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  loadTxt: { marginTop: 12, color: C.gray, fontSize: F.sm },

  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon: { fontSize: 52, marginBottom: 12 },
  emptyTitle: { fontSize: F.lg, fontWeight: '700', color: C.black, textAlign: 'center' },
  emptySub: { fontSize: F.sm, color: C.gray, textAlign: 'center', marginTop: 6, lineHeight: 20 },
})
