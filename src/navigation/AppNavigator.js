import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator  } from '@react-navigation/stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, Text } from 'react-native'
import { useAuth } from '../context/AuthContext'
import { Loading } from '../components/UI'
import { C, F } from '../utils/theme'

// ── Auth ──────────────────────────────────────────────────────────
import LoginScreen    from '../screens/auth/LoginScreen'
import RegisterScreen from '../screens/auth/RegisterScreen'

// ── Particulier ───────────────────────────────────────────────────
import DashboardParticulier from '../screens/particulier/DashboardParticulier'
import DemandesScreen       from '../screens/particulier/DemandesScreen'

// ── Artisan ───────────────────────────────────────────────────────
import { DashboardArtisan, DemandesArtisanScreen, MesDevisScreen } from '../screens/artisan/ArtisanScreens'

// ── Shared ────────────────────────────────────────────────────────
import { MessagesListScreen, ConversationScreen }                  from '../screens/shared/MessagesScreens'
import { ArtisansListScreen, ArtisanDetailScreen }                 from '../screens/shared/ArtisansScreens'
import { NotificationsScreen, ProfileScreen, SatisfactionScreen }  from '../screens/shared/SharedScreens'

const Stack = createStackNavigator()
const Tab   = createBottomTabNavigator()

// ── Icône tab ─────────────────────────────────────────────────────
function TabIco({ emoji, label, focused }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 6 }}>
      <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
      <Text style={{ fontSize: 9, color: focused ? C.gold : C.gray, fontWeight: focused ? '700' : '400', marginTop: 1 }}>
        {label}
      </Text>
    </View>
  )
}

const TAB_OPTS = {
  headerShown: false,
  tabBarStyle: {
    height: 64,
    paddingBottom: 8,
    paddingTop: 2,
    borderTopWidth: 1,
    borderTopColor: C.grayBorder,
    backgroundColor: C.white,
  },
  tabBarShowLabel: false,
}

// ── Tabs Particulier ──────────────────────────────────────────────
function ParticulierTabs() {
  return (
    <Tab.Navigator screenOptions={TAB_OPTS}>
      <Tab.Screen name="Home"          component={DashboardParticulier} options={{ tabBarIcon: ({ focused }) => <TabIco emoji="🏠" label="Accueil"    focused={focused}/> }}/>
      <Tab.Screen name="Demandes"      component={DemandesScreen}       options={{ tabBarIcon: ({ focused }) => <TabIco emoji="📋" label="Demandes"   focused={focused}/> }}/>
      <Tab.Screen name="ArtisansList"  component={ArtisansListScreen}   options={{ tabBarIcon: ({ focused }) => <TabIco emoji="🔍" label="Artisans"   focused={focused}/> }}/>
      <Tab.Screen name="Messages"      component={MessagesListScreen}   options={{ tabBarIcon: ({ focused }) => <TabIco emoji="💬" label="Messages"   focused={focused}/> }}/>
      <Tab.Screen name="Profile"       component={ProfileScreen}        options={{ tabBarIcon: ({ focused }) => <TabIco emoji="👤" label="Profil"     focused={focused}/> }}/>
    </Tab.Navigator>
  )
}

// ── Tabs Artisan ──────────────────────────────────────────────────
function ArtisanTabs() {
  return (
    <Tab.Navigator screenOptions={TAB_OPTS}>
      <Tab.Screen name="Home"             component={DashboardArtisan}      options={{ tabBarIcon: ({ focused }) => <TabIco emoji="🏠" label="Accueil"   focused={focused}/> }}/>
      <Tab.Screen name="DemandesArtisan"  component={DemandesArtisanScreen} options={{ tabBarIcon: ({ focused }) => <TabIco emoji="📋" label="Demandes"  focused={focused}/> }}/>
      <Tab.Screen name="MesDevis"         component={MesDevisScreen}        options={{ tabBarIcon: ({ focused }) => <TabIco emoji="📄" label="Devis"     focused={focused}/> }}/>
      <Tab.Screen name="Messages"         component={MessagesListScreen}    options={{ tabBarIcon: ({ focused }) => <TabIco emoji="💬" label="Messages"  focused={focused}/> }}/>
      <Tab.Screen name="Profile"          component={ProfileScreen}         options={{ tabBarIcon: ({ focused }) => <TabIco emoji="👤" label="Profil"    focused={focused}/> }}/>
    </Tab.Navigator>
  )
}

// ── Options header standard ───────────────────────────────────────
const HEADER_OPTS = {
  headerStyle: { backgroundColor: C.white },
  headerTintColor: C.black,
  headerTitleStyle: { fontWeight: '700', fontSize: F.lg },
  headerBackTitleVisible: false,
}

// ── Root Navigator ────────────────────────────────────────────────
export default function AppNavigator() {
  const { user, loading } = useAuth()
  if (loading) return <Loading/>

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        {/* ── NON CONNECTÉ ── */}
        {!user ? (
          <>
            <Stack.Screen name="Login"    component={LoginScreen}/>
            <Stack.Screen name="Register" component={RegisterScreen}/>
          </>
        ) : (
          <>
            {/* ── TABS PAR RÔLE ── */}
            {user.role === 'artisan'
              ? <Stack.Screen name="ArtisanTabs"     component={ArtisanTabs}/>
              : <Stack.Screen name="ParticulierTabs" component={ParticulierTabs}/>
            }

            {/* ── ÉCRANS COMMUNS (stack par-dessus les tabs) ── */}
            <Stack.Screen name="Conversation"    component={ConversationScreen}    options={({ route }) => ({ ...HEADER_OPTS, headerShown: true, title: route.params?.nom || 'Conversation' })}/>
            <Stack.Screen name="ArtisanDetail"   component={ArtisanDetailScreen}  options={{ headerShown: false }}/>
            <Stack.Screen name="Notifications"   component={NotificationsScreen}  options={{ ...HEADER_OPTS, headerShown: true, title: 'Notifications' }}/>
            <Stack.Screen name="Satisfaction"    component={SatisfactionScreen}   options={{ ...HEADER_OPTS, headerShown: true, title: 'Évaluer le travail' }}/>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
