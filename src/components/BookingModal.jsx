import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { buildBookableSlots } from '../utils/schedule';
import { colors, fonts, radius } from '../theme/tokens';

export default function BookingModal({ tutor, onClose, onBooked }) {
  const { token } = useAuth();
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [note, setNote] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadAvailability() {
      setLoadingSlots(true);
      setError('');
      try {
        const availability = await api.getTutorAvailability(tutor.user_id);
        if (!cancelled) setSlots(buildBookableSlots(availability));
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    loadAvailability();
    return () => {
      cancelled = true;
    };
  }, [tutor.user_id]);

  async function handleConfirm() {
    if (!selectedSlot) {
      setError('Selecciona un horario disponible primero');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.createBooking(
        {
          tutor_user_id: tutor.user_id,
          subject_id: tutor.subjects[0]?.id ?? null,
          start_time: selectedSlot.start.toISOString(),
          end_time: selectedSlot.end.toISOString(),
          notes: note || null,
        },
        token
      );
      setConfirmed(true);
      setTimeout(() => {
        onBooked(selectedSlot.label);
      }, 900);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal animationType="fade" transparent visible onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <View style={styles.modal}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Reservar con {tutor.full_name}</Text>
                <Text style={styles.subtitle}>
                  {tutor.subjects.map((s) => s.name).join(' · ') || 'Sin materias'} · $
                  {new Intl.NumberFormat('es-CO').format(tutor.hourly_rate)}/hora
                </Text>
              </View>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Horarios disponibles (próximas 2 semanas)</Text>

            {loadingSlots && <Text style={styles.spinnerRow}>Cargando disponibilidad...</Text>}

            {!loadingSlots && slots.length === 0 && (
              <Text style={styles.empty}>Este tutor no tiene horarios disponibles próximamente.</Text>
            )}

            {!loadingSlots && slots.length > 0 && (
              <View style={styles.slotGrid}>
                {slots.map((slot) => {
                  const selected = selectedSlot?.id === slot.id;
                  return (
                    <TouchableOpacity
                      key={slot.id}
                      style={[styles.slot, selected && styles.slotSelected]}
                      onPress={() => setSelectedSlot(slot)}
                    >
                      <Text style={[styles.slotText, selected && styles.slotTextSelected]}>
                        {slot.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Nota para el tutor (opcional)</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Ej. Quiero enfocarme en integrales por partes"
              placeholderTextColor={colors.inkSoft}
              multiline
              style={styles.textarea}
            />

            {error ? <Text style={styles.errorBox}>{error}</Text> : null}

            {confirmed && (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>
                  ✓ Solicitud enviada. Recibirás una notificación cuando el tutor confirme.
                </Text>
              </View>
            )}

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.primaryBtn, (submitting || loadingSlots || confirmed) && styles.btnDisabled]}
                onPress={handleConfirm}
                disabled={submitting || loadingSlots || confirmed}
              >
                <Text style={styles.primaryBtnText}>
                  {submitting ? 'Enviando...' : 'Confirmar reserva'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.ghostBtn, submitting && styles.btnDisabled]}
                onPress={onClose}
                disabled={submitting}
              >
                <Text style={styles.ghostBtnText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(27,42,74,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: colors.paperCard,
    borderRadius: 14,
    maxWidth: 480,
    width: '100%',
    padding: 26,
    maxHeight: '88%',
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  title: { fontSize: 19, fontFamily: fonts.display, color: colors.ink },
  subtitle: { fontSize: 12.5, color: colors.inkSoft, marginTop: 4 },
  close: { fontSize: 20, color: colors.inkSoft, marginLeft: 12 },
  fieldLabel: {
    fontSize: 11.5,
    fontFamily: fonts.bodySemiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: colors.inkSoft,
    marginBottom: 8,
  },
  spinnerRow: { textAlign: 'center', padding: 20, color: colors.inkSoft, fontSize: 13.5 },
  empty: { padding: 20, textAlign: 'center', color: colors.inkSoft, fontSize: 13.5 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  slot: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 7,
    paddingVertical: 9,
    paddingHorizontal: 6,
    backgroundColor: colors.paper,
    width: '31%',
    alignItems: 'center',
  },
  slotSelected: { backgroundColor: colors.amber, borderColor: colors.amber },
  slotText: { fontFamily: fonts.mono, fontSize: 12, color: colors.ink, textAlign: 'center' },
  slotTextSelected: { fontFamily: fonts.monoBold, color: colors.ink },
  textarea: {
    width: '100%',
    fontFamily: fonts.body,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 7,
    minHeight: 64,
    fontSize: 13,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  errorBox: {
    backgroundColor: colors.coralSoft,
    color: colors.coral,
    fontSize: 13,
    padding: 10,
    borderRadius: 7,
    marginTop: 10,
  },
  confirmBox: { backgroundColor: colors.sageSoft, borderRadius: 8, padding: 12, marginTop: 10 },
  confirmText: { color: '#3D5C46', fontSize: 13 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  primaryBtn: { flex: 1, backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  ghostBtn: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 7,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  ghostBtnText: { color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  btnDisabled: { opacity: 0.55 },
});
