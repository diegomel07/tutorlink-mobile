import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, fonts, radius } from '../theme/tokens';

function initials(fullName) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function starString(rating) {
  const rounded = Math.round(rating);
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
}

export default function TutorCard({ tutor, onBook }) {
  const formattedRate = new Intl.NumberFormat('es-CO').format(tutor.hourly_rate);

  return (
    <View style={styles.card}>
      <View style={styles.accent} />
      <View style={styles.head}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(tutor.full_name)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{tutor.full_name}</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {tutor.subjects.length > 0
              ? tutor.subjects.map((s) => s.name).join(' · ')
              : 'Sin materias registradas'}
          </Text>
        </View>
      </View>

      <View style={styles.ratingRow}>
        <Text style={styles.stars}>{starString(tutor.average_rating)}</Text>
        <Text style={styles.ratingValue}>{tutor.average_rating.toFixed(1)}</Text>
      </View>

      <View style={styles.tags}>
        {tutor.subjects.map((s) => (
          <View style={styles.tag} key={s.id}>
            <Text style={styles.tagText}>{s.name}</Text>
          </View>
        ))}
      </View>

      <View style={styles.priceRow}>
        <Text style={styles.price}>
          ${formattedRate} <Text style={styles.priceUnit}>/hora</Text>
        </Text>
        <TouchableOpacity style={styles.bookBtn} onPress={() => onBook(tutor)}>
          <Text style={styles.bookBtnText}>Reservar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paperCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 18,
    gap: 10,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  accent: { position: 'absolute', top: 0, left: 0, right: 0, height: 5, backgroundColor: colors.amber },
  head: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 4 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: colors.amber, fontFamily: fonts.display, fontSize: 16 },
  name: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  sub: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stars: { color: colors.amber, letterSpacing: 1, marginRight: 5 },
  ratingValue: { fontSize: 13, fontFamily: fonts.bodySemiBold, color: colors.ink },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: colors.sageSoft,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: { color: colors.sage, fontSize: 11.5, fontFamily: fonts.bodySemiBold },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    borderStyle: 'dashed',
  },
  price: { fontFamily: fonts.mono, fontWeight: '600', fontSize: 14.5, color: colors.ink },
  priceUnit: { fontSize: 11, color: colors.inkSoft, fontFamily: fonts.body },
  bookBtn: { backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 9, paddingHorizontal: 15 },
  bookBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13 },
});
