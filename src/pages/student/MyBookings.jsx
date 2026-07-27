import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatBookingDate } from '../../utils/schedule';
import { colors, fonts, radius, statusColors } from '../../theme/tokens';

const STATUS_LABEL = {
  PENDING: 'Pendiente', CONFIRMED: 'Confirmada', COMPLETED: 'Completada',
  CANCELLED: 'Cancelada', RESCHEDULED: 'Reprogramada',
};

export default function MyBookings() {
  const { token, user } = useAuth();
  const showToast = useToast();
  const [bookings, setBookings] = useState([]);
  const [tutorNames, setTutorNames] = useState({});
  const [subjectNames, setSubjectNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [myBookings, tutors, subjects] = await Promise.all([
        api.listMyBookings(token),
        api.searchTutors({}),
        api.listSubjects(),
      ]);
      setBookings(myBookings);
      setTutorNames(Object.fromEntries(tutors.map((t) => [t.user_id, t.full_name])));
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

  const myStudentBookings = useMemo(
    () => bookings.filter((b) => b.student_user_id === user.id),
    [bookings, user.id]
  );

  async function handleCancel(bookingId) {
    setCancellingId(bookingId);
    try {
      await api.cancelBooking(bookingId, token);
      showToast('Sesión cancelada y tutor notificado');
      await loadAll();
    } catch (err) {
      showToast(err.message);
    } finally {
      setCancellingId(null);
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
      <View style={styles.card}>
        {myStudentBookings.length === 0 ? (
          <Text style={styles.empty}>
            Aún no tienes reservas. Busca un tutor para agendar tu primera sesión.
          </Text>
        ) : (
          myStudentBookings.map((b, i) => {
            const status = statusColors[b.status];
            const isLast = i === myStudentBookings.length - 1;
            return (
              <View key={b.id} style={[styles.row, isLast && styles.rowLast]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tutorName}>
                    {tutorNames[b.tutor_user_id] || `#${b.tutor_user_id}`}
                  </Text>
                  <Text style={styles.subjectName}>
                    {b.subject_id ? (subjectNames[b.subject_id] || '—') : '—'}
                  </Text>
                  <Text style={styles.date}>{formatBookingDate(b.start_time)}</Text>
                </View>
                <View style={styles.rowRight}>
                  <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.fg }]}>
                      {STATUS_LABEL[b.status]}
                    </Text>
                  </View>
                  {(b.status === 'PENDING' || b.status === 'CONFIRMED') ? (
                    <TouchableOpacity
                      style={[styles.cancelBtn, cancellingId === b.id && styles.btnDisabled]}
                      onPress={() => handleCancel(b.id)}
                      disabled={cancellingId === b.id}
                    >
                      <Text style={styles.cancelBtnText}>
                        {cancellingId === b.id ? 'Cancelando...' : 'Cancelar'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}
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
    backgroundColor: colors.paperCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  empty: { padding: 30, textAlign: 'center', color: colors.inkSoft, fontSize: 13.5 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: 10,
  },
  rowLast: { borderBottomWidth: 0 },
  tutorName: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.ink },
  subjectName: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  date: { fontFamily: fonts.mono, fontSize: 12, color: colors.inkSoft, marginTop: 4 },
  rowRight: { alignItems: 'flex-end', gap: 8 },
  statusPill: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  statusText: { fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  cancelBtn: { backgroundColor: colors.coralSoft, borderRadius: 7, paddingVertical: 6, paddingHorizontal: 11 },
  cancelBtnText: { color: colors.coral, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  btnDisabled: { opacity: 0.6 },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7, margin: 16 },
  spinnerRow: { paddingVertical: 30, alignItems: 'center' },
});
