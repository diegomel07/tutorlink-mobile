import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { api } from '../../api/client';
import TutorCard from '../../components/TutorCard';
import BookingModal from '../../components/BookingModal';
import { useToast } from '../../context/ToastContext';
import { DAY_LABEL_ES_LONG, DAY_ORDER } from '../../utils/schedule';
import { colors, fonts, radius } from '../../theme/tokens';

export default function TutorSearch() {
  const showToast = useToast();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingTutor, setBookingTutor] = useState(null);

  const [subject, setSubject] = useState('');
  const [minRating, setMinRating] = useState('0');
  const [dayOfWeek, setDayOfWeek] = useState('');

  async function runSearch() {
    setLoading(true);
    setError('');
    try {
      const results = await api.searchTutors({
        subject: subject.trim() || undefined,
        minRating: minRating !== '0' ? minRating : undefined,
        dayOfWeek: dayOfWeek || undefined,
      });
      setTutors(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.subview}>
      <View style={styles.filtersCard}>
        <TextInput
          style={styles.textInput}
          placeholder="Buscar por materia (ej. Cálculo, Inglés...)"
          placeholderTextColor={colors.inkSoft}
          value={subject}
          onChangeText={setSubject}
        />
        <View style={styles.pickerRow}>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={dayOfWeek} onValueChange={setDayOfWeek} style={styles.picker}>
              <Picker.Item label="Disponibilidad (cualquier día)" value="" />
              {DAY_ORDER.map((d) => (
                <Picker.Item key={d} label={DAY_LABEL_ES_LONG[d]} value={d} />
              ))}
            </Picker>
          </View>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={minRating} onValueChange={setMinRating} style={styles.picker}>
              <Picker.Item label="Calificación mínima" value="0" />
              <Picker.Item label="4.5+" value="4.5" />
              <Picker.Item label="4.0+" value="4" />
              <Picker.Item label="3.5+" value="3.5" />
            </Picker>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.goBtn, loading && styles.btnDisabled]}
          onPress={runSearch}
          disabled={loading}
        >
          <Text style={styles.goBtnText}>{loading ? 'Buscando...' : 'Buscar'}</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.errorBox}>{error}</Text> : null}

      {loading && (
        <View style={styles.spinnerRow}>
          <ActivityIndicator color={colors.ink} />
        </View>
      )}

      {!loading && tutors.length === 0 && !error && (
        <Text style={styles.empty}>No encontramos tutores con esos filtros. Prueba ajustando la búsqueda.</Text>
      )}

      {!loading && tutors.length > 0 && (
        <View style={styles.tutorGrid}>
          {tutors.map((t) => (
            <TutorCard key={t.user_id} tutor={t} onBook={setBookingTutor} />
          ))}
        </View>
      )}

      {bookingTutor && (
        <BookingModal
          tutor={bookingTutor}
          onClose={() => setBookingTutor(null)}
          onBooked={(slotLabel) => {
            setBookingTutor(null);
            showToast(`Reserva solicitada · ${slotLabel}`);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  subview: {},
  filtersCard: {
    backgroundColor: colors.paperCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 16,
    gap: 10,
    marginBottom: 22,
  },
  textInput: {
    fontFamily: fonts.body, fontSize: 13.5, paddingVertical: 10, paddingHorizontal: 12,
    borderWidth: 1, borderColor: colors.line, borderRadius: 7, backgroundColor: colors.paper, color: colors.ink,
  },
  pickerRow: { flexDirection: 'row', gap: 10 },
  pickerWrap: { flex: 1, borderWidth: 1, borderColor: colors.line, borderRadius: 7, overflow: 'hidden', backgroundColor: colors.paper },
  picker: { color: colors.ink },
  goBtn: { backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 11, alignItems: 'center' },
  goBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13.5 },
  btnDisabled: { opacity: 0.6 },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7, marginBottom: 14 },
  spinnerRow: { paddingVertical: 30, alignItems: 'center' },
  empty: { padding: 30, textAlign: 'center', color: colors.inkSoft, fontSize: 13.5 },
  tutorGrid: {},
});
