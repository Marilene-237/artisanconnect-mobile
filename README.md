# 📱 ArtisanConnect Mobile

Application mobile React Native / Expo — Plateforme camerounaise de mise en relation artisans/particuliers.

---

## 🚀 LANCER L'APP EN LOCAL (développement)

### Prérequis
- Node.js 18+
- **Expo Go** installé sur le téléphone Android ([Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent))
- Backend ArtisanConnect démarré sur le PC

### Étape 1 — Installer les dépendances
```bash
cd artisan-connect-mobile
npm install
```

### Étape 2 — Configurer l'IP du backend
Ouvre `src/api/axios.js` et remplace par l'IP de ton PC :
```javascript
export const API_BASE = 'http://192.168.1.100:8000/api'
```
**Trouver l'IP :** CMD Windows → `ipconfig` → "Adresse IPv4"

### Étape 3 — Lancer
```bash
npx expo start
```

### Étape 4 — Scanner le QR code
Ouvre **Expo Go** → Scanner le QR code affiché dans le terminal

⚠️ Téléphone et PC doivent être sur le **même réseau WiFi**

---

## 📦 GÉNÉRER L'APK (pour distribuer)

### Option 1 — EAS Build (recommandé, cloud)
```bash
# Installer EAS CLI
npm install -g eas-cli

# Se connecter à Expo
npx eas login

# Configurer le projet
npx eas build:configure

# Générer l'APK
npx eas build -p android --profile preview
```
L'APK sera disponible en téléchargement sur expo.dev

### Option 2 — Build local (Android Studio requis)
```bash
npx expo prebuild
cd android
./gradlew assembleRelease
```
APK dans `android/app/build/outputs/apk/release/`

---

## 🌐 HÉBERGER POUR LES JURYS

### Backend (Railway / Render)
1. Héberge le backend FastAPI sur Railway ou Render
2. Note l'URL publique : `https://artisanconnect-backend.railway.app`

### Configurer l'URL de production
Dans `app.json`, change :
```json
"extra": {
  "apiUrl": "https://artisanconnect-backend.railway.app/api"
}
```

Puis regénère l'APK avec EAS Build.

### Distribuer l'APK aux jurys
1. Télécharge l'APK depuis expo.dev
2. Envoie le fichier `.apk` aux jurys par WhatsApp/email
3. Sur Android : Paramètres → Sécurité → Activer "Sources inconnues"
4. Installer l'APK

---

## 📱 FONCTIONNALITÉS DE L'APPLICATION

### 🏠 Particulier
| Écran | Fonctionnalité |
|-------|---------------|
| Dashboard | Stats, actions rapides, devis reçus, dernières demandes |
| Mes demandes | Créer, voir, accepter/refuser devis, payer, évaluer, supprimer |
| Trouver artisan | Recherche par nom/métier, filtres, profil complet |
| Messagerie | Conversations, envoi texte + photos, suppression |
| Notifications | Toutes les notifs cliquables avec redirection |
| Profil | Modifier infos, changer photo, supprimer compte |

### 🔧 Artisan
| Écran | Fonctionnalité |
|-------|---------------|
| Dashboard | Stats, demandes proches, devis récents |
| Demandes proches | Liste filtrée par métier, soumettre un devis |
| Mes devis | Liste statuts, déclarer travail terminé |
| Messagerie | Conversations avec particuliers |
| Profil | Modifier infos, métier, localisation |

### Shared
- Évaluation du travail (satisfait/insatisfait)
- Ouverture de litige
- Notifications push

---

## 🗂️ STRUCTURE DU PROJET

```
artisan-connect-mobile/
├── App.js                          ← Point d'entrée
├── app.json                        ← Config Expo
├── eas.json                        ← Config build APK
├── src/
│   ├── api/
│   │   └── axios.js               ← Client HTTP + URL backend
│   ├── context/
│   │   └── AuthContext.js         ← Authentification JWT
│   ├── navigation/
│   │   └── AppNavigator.js        ← Toute la navigation
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.js     ← Connexion
│   │   │   └── RegisterScreen.js  ← Inscription (rôle 1→infos)
│   │   ├── particulier/
│   │   │   ├── DashboardParticulier.js
│   │   │   └── DemandesScreen.js  ← CRUD demandes + devis
│   │   ├── artisan/
│   │   │   └── ArtisanScreens.js  ← Dashboard + Demandes + MesDevis
│   │   └── shared/
│   │       ├── ArtisansScreens.js ← Liste + Détail artisan
│   │       ├── MessagesScreens.js ← Liste conv + Conversation
│   │       └── SharedScreens.js   ← Notifs + Profil + Satisfaction
│   ├── components/
│   │   └── UI.js                  ← Btn, Card, Badge, Avatar, Stars…
│   └── utils/
│       └── theme.js               ← Couleurs, polices, ombres
```

---

## 🔑 COMPTES DE TEST

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@artisanconnect.cm | (votre mot de passe admin) |
| Artisan | (email artisan test) | (mot de passe) |
| Particulier | (email particulier test) | (mot de passe) |

---

## 🎨 CHARTE GRAPHIQUE

- **Couleur principale :** `#D4AF37` (Or)
- **Couleur secondaire :** `#1B2A4A` (Bleu nuit)
- **Succès :** `#10B981` (Vert)
- **Erreur :** `#EF4444` (Rouge)
- **Font :** System (iOS SF Pro / Android Roboto)
