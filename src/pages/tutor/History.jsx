import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatBookingDateTime } from '../../utils/schedule';
import { colors, fonts, radius, statusColors } from '../../theme/tokens';

const STATUS_LABEL = {
  PENDING: 'Pendiente', CONFIRMED: 'Confirmada', COMPLETED: 'Completada',
  CANCELLED: 'Cancelada', RESCHEDULED: 'Reprogramada',
};

export default function History() {
  const { token, user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [subjectNames, setSubjectNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [myBookings, subjects] = await Promise.all([
          api.listMyBookings(token),
          api.listSubjects(),
        ]);
        if (cancelled) return;
        setBookings(myBookings);
        setSubjectNames(Object.fromEntries(subjects.map((s) => [s.id, s.name])));
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const history = useMemo(
    () =>
      bookings.filter(
        (b) => b.tutor_user_id === user.id && (b.status === 'COMPLETED' || b.status === 'CANCELLED')
      ),
    [bookings, user.id]
  );

  if (loading) {
    return (
      <View style={styles.spinnerRow}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }
  if (error) return <Text style={styles.errorBox}>{error}</Text>;

  return (
    <View style={styles.subview}>
      <View style={styles.card}>
        {history.length === 0 ? (
          <Text style={styles.empty}>Aún no tienes sesiones completadas o canceladas.</Text>
        ) : (
          history.map((b, i) => {
            const status = statusColors[b.status];
            return (
              <View key={b.id} style={[styles.row, i === history.length - 1 && styles.rowLast]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>Estudiante #{b.student_user_id}</Text>
                  <Text style={styles.subjectName}>
                    {b.subject_id ? (subjectNames[b.subject_id] || '—') : '—'}
                  </Text>
                  <Text style={styles.date}>{formatBookingDateTime(b.start_time)}</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
                  <Text style={[styles.statusText, { color: status.fg }]}>{STATUS_LABEL[b.status]}</Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  subview: {},
  card: {
    backgroundColor: colors.paperCard, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.md, overflow: 'hidden',
  },
  empty: { padding: 24, textAlign: 'center', color: colors.inkSoft, fontSize: 13.5 },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: 16, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  studentName: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.ink },
  subjectName: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  date: { fontFamily: fonts.mono, fontSize: 12, color: colors.inkSoft, marginTop: 4 },
  statusPill: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, alignSelf: 'flex-start' },
  statusText: { fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7, margin: 16 },
  spinnerRow: { paddingVertical: 30, alignItems: 'center' },
});
