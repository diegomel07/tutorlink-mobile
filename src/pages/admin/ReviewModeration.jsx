import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useToast } from '../../context/ToastContext';
import { colors, fonts, radius } from '../../theme/tokens';

const INITIAL_REVIEWS = [
  {
    id: 1,
    excerpt: 'Este tutor nunca llega a tiempo, pérdida total de mi tiempo y dinero...',
    author: 'Anon. 88',
    tutor: 'Andrés Peña',
    reportReason: 'Lenguaje ofensivo',
    resolution: null,
  },
  {
    id: 2,
    excerpt: 'No recomiendo, muy mal profesor y encima cobra de más...',
    author: 'Anon. 41',
    tutor: 'Laura Salas',
    reportReason: 'Posible spam',
    resolution: null,
  },
];

export default function ReviewModeration() {
  const showToast = useToast();
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  function moderate(id, resolution) {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, resolution } : r)));
    showToast(resolution === 'Eliminada' ? 'Reseña eliminada' : 'Reseña mantenida en la plataforma');
  }

  return (
    <View style={styles.card}>
      {reviews.map((r, i) => (
        <View key={r.id} style={[styles.row, i === reviews.length - 1 && styles.rowLast]}>
          <Text style={styles.excerpt} numberOfLines={2}>“{r.excerpt}”</Text>
          <Text style={styles.meta}>{r.author} · sobre {r.tutor}</Text>
          <Text style={styles.reason}>Motivo del reporte: {r.reportReason}</Text>

          {r.resolution ? (
            <View style={[styles.resolutionPill, r.resolution === 'Eliminada' ? styles.pillCoral : styles.pillGhost]}>
              <Text style={[styles.resolutionText, r.resolution === 'Eliminada' ? styles.textCoral : styles.textGhost]}>
                {r.resolution}
              </Text>
            </View>
          ) : (
            <View style={styles.actions}>
              <TouchableOpacity style={styles.removeBtn} onPress={() => moderate(r.id, 'Eliminada')}>
                <Text style={styles.removeBtnText}>Eliminar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.keepBtn} onPress={() => moderate(r.id, 'Mantenida')}>
                <Text style={styles.keepBtnText}>Mantener</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paperCard, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.md, overflow: 'hidden',
  },
  row: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 6 },
  rowLast: { borderBottomWidth: 0 },
  excerpt: { fontSize: 13.5, color: colors.ink, fontStyle: 'italic' },
  meta: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  reason: { fontSize: 12, color: colors.inkSoft },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  removeBtn: { backgroundColor: colors.coralSoft, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 13 },
  removeBtnText: { color: colors.coral, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  keepBtn: { borderWidth: 1, borderColor: colors.line, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 13 },
  keepBtnText: { color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  resolutionPill: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, marginTop: 8 },
  pillCoral: { backgroundColor: colors.coralSoft },
  pillGhost: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  resolutionText: { fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  textCoral: { color: colors.coral },
  textGhost: { color: colors.inkSoft },
});
