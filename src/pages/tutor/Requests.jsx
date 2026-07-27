import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatBookingDateTime } from '../../utils/schedule';
import { colors, fonts, radius, statusColors } from '../../theme/tokens';

export default function Requests() {
  const { token, user } = useAuth();
  const showToast = useToast();
  const [bookings, setBookings] = useState([]);
  const [subjectNames, setSubjectNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingId, setActingId] = useState(null);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [myBookings, subjects] = await Promise.all([
        api.listMyBookings(token),
        api.listSubjects(),
      ]);
      setBookings(myBookings);
      setSubjectNames(Object.fromEntries(subjects.map((s) => [s.id, s.name])));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pending = useMemo(
    () => bookings.filter((b) => b.tutor_user_id === user.id && b.status === 'PENDING'),
    [bookings, user.id]
  );
  const confirmed = useMemo(
    () => bookings.filter((b) => b.tutor_user_id === user.id && b.status === 'CONFIRMED'),
    [bookings, user.id]
  );

  async function handleAction(bookingId, action, successMsg) {
    setActingId(bookingId);
    try {
      await action(bookingId, token);
      showToast(successMsg);
      await loadAll();
    } catch (err) {
      showToast(err.message);
    } finally {
      setActingId(null);
    }
  }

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
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Solicitudes pendientes</Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{pending.length}</Text>
        </View>
      </View>

      <View style={styles.card}>
        {pending.length === 0 ? (
          <Text style={styles.empty}>No tienes solicitudes pendientes por ahora.</Text>
        ) : (
          pending.map((b, i) => (
            <View key={b.id} style={[styles.row, i === pending.length - 1 && styles.rowLast]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.studentName}>Estudiante #{b.student_user_id}</Text>
                <Text style={styles.subjectName}>
                  {b.subject_id ? (subjectNames[b.subject_id] || '—') : '—'}
                </Text>
                <Text style={styles.date}>{formatBookingDateTime(b.start_time)}</Text>
                {b.notes ? <Text style={styles.notes}>“{b.notes}”</Text> : null}
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.acceptBtn, actingId === b.id && styles.btnDisabled]}
                  disabled={actingId === b.id}
                  onPress={() => handleAction(b.id, api.acceptBooking, 'Solicitud aceptada · estudiante notificado')}
                >
                  <Text style={styles.acceptBtnText}>Aceptar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.declineBtn, actingId === b.id && styles.btnDisabled]}
                  disabled={actingId === b.id}
                  onPress={() => handleAction(b.id, api.declineBooking, 'Solicitud rechazada')}
                >
                  <Text style={styles.declineBtnText}>Rechazar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 26 }]}>Próximas sesiones confirmadas</Text>
      <View style={styles.card}>
        {confirmed.length === 0 ? (
          <Text style={styles.empty}>No tienes sesiones confirmadas próximamente.</Text>
        ) : (
          confirmed.map((b, i) => {
            const status = statusColors[b.status];
            return (
              <View key={b.id} style={[styles.row, i === confirmed.length - 1 && styles.rowLast]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>Estudiante #{b.student_user_id}</Text>
                  <Text style={styles.subjectName}>
                    {b.subject_id ? (subjectNames[b.subject_id] || '—') : '—'}
                  </Text>
                  <Text style={styles.date}>{formatBookingDateTime(b.start_time)}</Text>
                </View>
                <View style={styles.rowRight}>
                  <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.fg }]}>Confirmada</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.completeBtn, actingId === b.id && styles.btnDisabled]}
                    disabled={actingId === b.id}
                    onPress={() => handleAction(b.id, api.completeBooking, 'Sesión marcada como completada')}
                  >
                    <Text style={styles.completeBtnText}>
                      {actingId === b.id ? 'Guardando...' : 'Marcar completada'}
                    </Text>
                  </TouchableOpacity>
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
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  sectionTitle: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.ink },
  countPill: {
    backgroundColor: colors.amberSoft, paddingVertical: 2, paddingHorizontal: 9,
    borderRadius: 999, minWidth: 22, alignItems: 'center',
  },
  countText: { fontSize: 12, fontFamily: fonts.bodySemiBold, color: '#8A5F14' },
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
  notes: { fontSize: 12, color: colors.inkSoft, marginTop: 6, fontStyle: 'italic' },
  actions: { gap: 8, alignItems: 'flex-end' },
  acceptBtn: { backgroundColor: colors.sage, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 13 },
  acceptBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  declineBtn: { backgroundColor: colors.coralSoft, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 13 },
  declineBtnText: { color: colors.coral, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  rowRight: { alignItems: 'flex-end', gap: 8 },
  statusPill: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  statusText: { fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  completeBtn: { backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 12 },
  completeBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 11.5 },
  btnDisabled: { opacity: 0.6 },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7, margin: 16 },
  spinnerRow: { paddingVertical: 30, alignItems: 'center' },
});
