import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Layout from '../components/Layout';
import Accounts from './admin/Accounts';
import Disputes from './admin/Disputes';
import ReviewModeration from './admin/ReviewModeration';
import Subjects from './admin/Subjects';
import { colors, fonts, radius } from '../theme/tokens';

const TABS = [
  { id: 'subjects', label: 'Materias' },
  { id: 'accounts', label: 'Cuentas' },
  { id: 'disputes', label: 'Disputas' },
  { id: 'reviews', label: 'Moderación de reseñas' },
];

const STATS = [
  { num: '1.284', label: 'Estudiantes activos', trend: '▲ 6.2% este mes' },
  { num: '312', label: 'Tutores activos', trend: '▲ 3.1% este mes' },
  { num: '2.031', label: 'Sesiones reservadas', trend: '▲ 11.4% este mes' },
  { num: '3', label: 'Disputas abiertas', trend: null },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('subjects');

  return (
    <Layout>
      <View style={styles.view}>
        <Text style={styles.eyebrow}>Panel de administración</Text>
        <Text style={styles.pageTitle}>Salud general de la plataforma</Text>
        <Text style={styles.pageSub}>
          Gestiona el catálogo de materias, cuentas, disputas y reseñas reportadas.
        </Text>

        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            "Materias" está conectado a tu backend real. Las pestañas de Cuentas,
            Disputas y Moderación muestran datos de ejemplo porque el backend aún no
            tiene esos endpoints (FR-11) — conéctalas cuando estén disponibles.
          </Text>
        </View>

        <View style={styles.statGrid}>
          {STATS.map((s) => (
            <View style={styles.statCard} key={s.label}>
              <Text style={styles.statNum}>{s.num}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
              {s.trend ? <Text style={styles.statTrend}>{s.trend}</Text> : null}
            </View>
          ))}
        </View>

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

        {tab === 'subjects' && <Subjects />}
        {tab === 'accounts' && <Accounts />}
        {tab === 'disputes' && <Disputes />}
        {tab === 'reviews' && <ReviewModeration />}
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
  noticeBox: {
    backgroundColor: colors.amberSoft, borderRadius: radius.sm, padding: 12, marginTop: 16,
  },
  noticeText: { color: '#8A5F14', fontSize: 12.5, lineHeight: 18 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 },
  statCard: {
    backgroundColor: colors.paperCard, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.md, padding: 14, width: '48%', gap: 4,
  },
  statNum: { fontFamily: fonts.display, fontSize: 22, color: colors.ink },
  statLabel: { fontSize: 12, color: colors.inkSoft },
  statTrend: { fontSize: 11, color: colors.sage, fontFamily: fonts.bodySemiBold },
  subnav: { flexDirection: 'row', gap: 18, marginTop: 26, marginBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.line, flexWrap: 'wrap' },
  subnavItem: { paddingBottom: 10 },
  subnavText: { fontSize: 13.5, fontFamily: fonts.bodySemiBold, color: colors.inkSoft },
  subnavTextActive: { color: colors.ink },
  subnavIndicator: { height: 2, backgroundColor: colors.amber, marginTop: 9, borderRadius: 1 },
});
