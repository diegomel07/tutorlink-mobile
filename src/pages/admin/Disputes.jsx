import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useToast } from '../../context/ToastContext';
import { colors, fonts, radius } from '../../theme/tokens';

const INITIAL_DISPUTES = [
  { id: 'D-0231', student: 'Julián Torres', tutor: 'Andrés Peña', reason: 'Sesión no realizada', status: 'Pendiente' },
  { id: 'D-0230', student: 'Valeria Gómez', tutor: 'Camila Restrepo', reason: 'Desacuerdo de horario', status: 'Pendiente' },
  { id: 'D-0229', student: 'Mateo Duarte', tutor: 'Laura Salas', reason: 'Cobro duplicado', status: 'Pendiente' },
];

export default function Disputes() {
  const showToast = useToast();
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);

  function resolve(id) {
    setDisputes((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'Resuelta' } : d)));
    showToast(`Caso #${id} marcado como resuelto`);
  }

  return (
    <View style={styles.card}>
      {disputes.map((d, i) => {
        const resolved = d.status === 'Resuelta';
        return (
          <View key={d.id} style={[styles.row, i === disputes.length - 1 && styles.rowLast]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.caseId}>#{d.id}</Text>
              <Text style={styles.parties}>{d.student} · {d.tutor}</Text>
              <Text style={styles.reason}>{d.reason}</Text>
            </View>
            <View style={styles.rowRight}>
              <View style={[styles.statusPill, resolved ? styles.statusResolved : styles.statusPending]}>
                <Text style={[styles.statusText, resolved ? styles.statusTextResolved : styles.statusTextPending]}>
                  {d.status}
                </Text>
              </View>
              {!resolved && (
                <TouchableOpacity style={styles.resolveBtn} onPress={() => resolve(d.id)}>
                  <Text style={styles.resolveBtnText}>Resolver</Text>
                </TouchableOpacity>
              )}
            </View>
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
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: 16, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  caseId: { fontFamily: fonts.mono, fontSize: 12.5, color: colors.ink },
  parties: { fontFamily: fonts.bodySemiBold, fontSize: 13.5, color: colors.ink, marginTop: 4 },
  reason: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  rowRight: { alignItems: 'flex-end', gap: 8 },
  statusPill: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  statusPending: { backgroundColor: colors.amberSoft },
  statusResolved: { backgroundColor: colors.sageSoft },
  statusText: { fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  statusTextPending: { color: '#8A5F14' },
  statusTextResolved: { color: colors.sage },
  resolveBtn: { backgroundColor: colors.sage, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 13 },
  resolveBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 12 },
});
