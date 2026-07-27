import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Layout from '../components/Layout';
import TutorSearch from './student/TutorSearch';
import MyBookings from './student/MyBookings';
import { colors, fonts } from '../theme/tokens';

const TABS = [
  { id: 'search', label: 'Buscar tutores' },
  { id: 'bookings', label: 'Mis reservas' },
];

export default function StudentDashboard() {
  const [tab, setTab] = useState('search');

  return (
    <Layout>
      <View style={styles.view}>
        <Text style={styles.eyebrow}>Panel del estudiante</Text>
        <Text style={styles.pageTitle}>Encuentra tu próximo tutor</Text>
        <Text style={styles.pageSub}>
          Busca por materia, disponibilidad y calificación, reserva una sesión y gestiona tus reservas.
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

        {tab === 'search' && <TutorSearch />}
        {tab === 'bookings' && <MyBookings />}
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
