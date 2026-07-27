import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useToast } from '../../context/ToastContext';
import { colors, fonts, radius } from '../../theme/tokens';

const ROLE_LABEL = { STUDENT: 'Estudiante', TUTOR: 'Tutor', ADMIN: 'Administrador' };

const INITIAL_USERS = [
  { id: 1, name: 'Camila Restrepo', role: 'TUTOR', email: 'camila.restrepo@tutorlink.co', status: 'Activa' },
  { id: 2, name: 'Andrés Peña', role: 'TUTOR', email: 'andres.pena@tutorlink.co', status: 'Activa' },
  { id: 3, name: 'Laura Salas', role: 'TUTOR', email: 'laura.salas@tutorlink.co', status: 'Suspendida' },
  { id: 4, name: 'Julián Torres', role: 'STUDENT', email: 'julian.torres@tutorlink.co', status: 'Activa' },
  { id: 5, name: 'Valeria Gómez', role: 'STUDENT', email: 'valeria.gomez@tutorlink.co', status: 'Activa' },
  { id: 6, name: 'Mateo Duarte', role: 'STUDENT', email: 'mateo.duarte@tutorlink.co', status: 'Activa' },
];

export default function Accounts() {
  const showToast = useToast();
  const [users, setUsers] = useState(INITIAL_USERS);

  function toggleUser(id) {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = u.status === 'Suspendida' ? 'Activa' : 'Suspendida';
        showToast(
          nextStatus === 'Suspendida' ? `Cuenta de ${u.name} suspendida` : `Cuenta de ${u.name} reactivada`
        );
        return { ...u, status: nextStatus };
      })
    );
  }

  return (
    <View style={styles.card}>
      {users.map((u, i) => {
        const suspended = u.status === 'Suspendida';
        return (
          <View key={u.id} style={[styles.row, i === users.length - 1 && styles.rowLast]}>
            <View style={{ flex: 1.3 }}>
              <Text style={styles.name}>{u.name}</Text>
              <Text style={styles.role}>{ROLE_LABEL[u.role]}</Text>
            </View>
            <Text style={styles.email} numberOfLines={1}>{u.email}</Text>
            <View style={[styles.statusPill, suspended ? styles.statusSuspended : styles.statusActive]}>
              <Text style={[styles.statusText, suspended ? styles.statusTextSuspended : styles.statusTextActive]}>
                {u.status}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.actionBtn, suspended ? styles.reactivateBtn : styles.suspendBtn]}
              onPress={() => toggleUser(u.id)}
            >
              <Text style={[styles.actionBtnText, suspended ? styles.reactivateBtnText : styles.suspendBtnText]}>
                {suspended ? 'Reactivar' : 'Suspender'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paperCard, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.md, overflow: 'hidden',
  },
  row: {
    padding: 16, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 8,
  },
  rowLast: { borderBottomWidth: 0 },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.ink },
  role: { fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  email: { fontFamily: fonts.mono, fontSize: 11.5, color: colors.inkSoft },
  statusPill: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  statusActive: { backgroundColor: colors.sageSoft },
  statusSuspended: { backgroundColor: colors.coralSoft },
  statusText: { fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  statusTextActive: { color: colors.sage },
  statusTextSuspended: { color: colors.coral },
  actionBtn: { alignSelf: 'flex-start', borderRadius: 7, paddingVertical: 7, paddingHorizontal: 13 },
  suspendBtn: { backgroundColor: colors.coralSoft },
  reactivateBtn: { backgroundColor: colors.sageSoft },
  actionBtnText: { fontSize: 12, fontFamily: fonts.bodySemiBold },
  suspendBtnText: { color: colors.coral },
  reactivateBtnText: { color: colors.sage },
});
