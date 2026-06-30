/**
 * firebase.js
 * Configuration Firebase pour les notifications push
 * 
 * Pour configurer Firebase :
 * 1. Va sur https://console.firebase.google.com
 * 2. Crée un projet "ArtisanConnect"
 * 3. Ajoute une app Android (package: cm.artisanconnect.app)
 * 4. Télécharge google-services.json et mets-le à la racine
 * 5. Remplace les valeurs ci-dessous par celles de ton projet
 */
import { initializeApp } from 'firebase/app'

const firebaseConfig = {
  apiKey:            "VOTRE_API_KEY",
  authDomain:        "votre-projet.firebaseapp.com",
  projectId:         "votre-projet",
  storageBucket:     "votre-projet.appspot.com",
  messagingSenderId: "VOTRE_SENDER_ID",
  appId:             "VOTRE_APP_ID",
}

export const firebaseApp = initializeApp(firebaseConfig)
