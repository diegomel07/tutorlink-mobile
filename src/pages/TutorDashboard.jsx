import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Layout from '../components/Layout';
import Requests from './tutor/Requests';
import MyProfile from './tutor/MyProfile';
import History from './tutor/History';
import { colors, fonts } from '../theme/tokens';

const TABS = [
  { id: 'requests', label: 'Solicitudes' },
  { id: 'profile', label: 'Mi perfil' },
  { id: 'history', label: 'Historial' },
];

export default function TutorDashboard() {
  const [tab, setTab] = useState('requests');

  return (
    <Layout>
      <View style={styles.view}>
        <Text style={styles.eyebrow}>Panel del tutor</Text>
        <Text style={styles.pageTitle}>Gestiona tu perfil y tus clases</Text>
        <Text style={styles.pageSub}>
          Edita tu perfil y disponibilidad, acepta o rechaza solicitudes y revisa tu historial de sesiones.
        </Text>

        <View style={styles.subnav}>
          {TABS.map((t) => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} style={styles.subnavItem}>
              <Text style={[styles.subnavText, tab === t.id && styles.subnavTextActive]}>
                {t.label}
              </Text>
              {tab === t.id && <View style={styles.subnavIndicator} />}
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'requests' && <Requests />}
        {tab === 'profile' && <MyProfile />}
        {tab === 'history' && <History />}
      </View>
    </Layout>
  );
}

const styles = StyleSheet.create({
  view: { paddingTop: 30 },
  eyebrow: {
    fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.coral,
    fontFamily: fonts.bodySemiBold, marginBottom: 8,
  },
  pageTitle: { fontSize: 26, fontFamily: fonts.display, color: colors.ink, marginBottom: 6 },
  pageSub: { color: colors.inkSoft, fontSize: 14.5, lineHeight: 21 },
  subnav: { flexDirection: 'row', gap: 22, marginTop: 26, marginBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.line },
  subnavItem: { paddingBottom: 10 },
  subnavText: { fontSize: 14, fontFamily: fonts.bodySemiBold, color: colors.inkSoft },
  subnavTextActive: { color: colors.ink },
  subnavIndicator: { height: 2, backgroundColor: colors.amber, marginTop: 9, borderRadius: 1 },
});
