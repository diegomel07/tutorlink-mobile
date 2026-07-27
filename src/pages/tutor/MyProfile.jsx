import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DAY_LABEL_ES_LONG, DAY_ORDER } from '../../utils/schedule';
import { colors, fonts, radius } from '../../theme/tokens';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export default function MyProfile() {
  const { token, user } = useAuth();
  const showToast = useToast();

  const [subjects, setSubjects] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [bio, setBio] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);

  const [newDay, setNewDay] = useState(DAY_ORDER[0]);
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [addingSlot, setAddingSlot] = useState(false);
  const [slotError, setSlotError] = useState('');

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [profile, allSubjects, avail] = await Promise.all([
        api.getMyTutorProfile(token),
        api.listSubjects(),
        api.getTutorAvailability(user.id),
      ]);
      setBio(profile.bio || '');
      setQualifications(profile.qualifications || '');
      setHourlyRate(profile.hourly_rate != null ? String(profile.hourly_rate) : '');
      setSelectedSubjectIds((profile.subjects || []).map((s) => s.id));
      setSubjects(allSubjects);
      setAvailabilities(avail);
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

  function toggleSubject(id) {
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const rate = parseFloat(hourlyRate);
      await api.updateMyTutorProfile(
        {
          bio: bio || null,
          qualifications: qualifications || null,
          hourly_rate: Number.isFinite(rate) ? rate : 0,
          subject_ids: selectedSubjectIds,
        },
        token
      );
      showToast('Perfil actualizado correctamente');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSlot() {
    setSlotError('');
    if (!TIME_RE.test(newStart) || !TIME_RE.test(newEnd)) {
      setSlotError('Usa el formato HH:MM (ej. 09:00) para inicio y fin');
      return;
    }
    if (newEnd <= newStart) {
      setSlotError('La hora de fin debe ser mayor que la de inicio');
      return;
    }
    setAddingSlot(true);
    try {
      await api.addMyAvailability(
        {
          day_of_week: newDay,
          start_time: `${newStart}:00`,
          end_time: `${newEnd}:00`,
          is_recurring: true,
          specific_date: null,
        },
        token
      );
      showToast('Horario agregado a tu disponibilidad');
      setNewStart('');
      setNewEnd('');
      const avail = await api.getTutorAvailability(user.id);
      setAvailabilities(avail);
    } catch (err) {
      setSlotError(err.message);
    } finally {
      setAddingSlot(false);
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
        <View style={styles.formPad}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Nombre completo</Text>
            <TextInput style={[styles.input, styles.inputDisabled]} value={user.full_name} editable={false} />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Correo</Text>
            <TextInput style={[styles.input, styles.inputDisabled]} value={user.email} editable={false} />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Tarifa por hora (COP)</Text>
            <TextInput
              style={styles.input}
              value={hourlyRate}
              onChangeText={setHourlyRate}
              keyboardType="numeric"
              placeholder="45000"
              placeholderTextColor={colors.inkSoft}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Cualificaciones</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={qualifications}
              onChangeText={setQualifications}
              placeholder="Ej. Ingeniero(a) Matemático, 5 años de experiencia..."
              placeholderTextColor={colors.inkSoft}
              multiline
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Biografía</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={bio}
              onChangeText={setBio}
              placeholder="Cuéntale a tus estudiantes sobre tu estilo de enseñanza..."
              placeholderTextColor={colors.inkSoft}
              multiline
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Materias que enseño</Text>
            <View style={styles.chipRow}>
              {subjects.map((s) => {
                const selected = selectedSubjectIds.includes(s.id);
                return (
                  <TouchableOpacity
                    key={s.id}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => toggleSubject(s.id)}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{s.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.saveRow}>
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.btnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>{saving ? 'Guardando...' : 'Guardar cambios'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 26 }]}>Disponibilidad semanal</Text>
      <View style={styles.card}>
        <View style={styles.formPad}>
          {DAY_ORDER.map((day) => {
            const daySlots = availabilities.filter((a) => a.day_of_week === day && a.is_available !== false);
            return (
              <View key={day} style={styles.availDayRow}>
                <Text style={styles.availDayLabel}>{DAY_LABEL_ES_LONG[day]}</Text>
                <View style={styles.availSlots}>
                  {daySlots.length === 0 ? (
                    <Text style={styles.availEmpty}>Sin horarios</Text>
                  ) : (
                    daySlots.map((a) => (
                      <View key={a.id} style={styles.availPill}>
                        <Text style={styles.availPillText}>
                          {a.start_time.slice(0, 5)}–{a.end_time.slice(0, 5)}
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.addSlotBar}>
          <Text style={[styles.fieldLabel, { marginBottom: 8 }]}>Agregar horario</Text>
          <View style={styles.addSlotRow}>
            <View style={styles.pickerWrap}>
              <Picker selectedValue={newDay} onValueChange={setNewDay} style={styles.picker}>
                {DAY_ORDER.map((d) => (
                  <Picker.Item key={d} label={DAY_LABEL_ES_LONG[d]} value={d} />
                ))}
              </Picker>
            </View>
            <TextInput
              style={[styles.input, styles.timeInput]}
              value={newStart}
              onChangeText={setNewStart}
              placeholder="09:00"
              placeholderTextColor={colors.inkSoft}
            />
            <Text style={styles.toLabel}>a</Text>
            <TextInput
              style={[styles.input, styles.timeInput]}
              value={newEnd}
              onChangeText={setNewEnd}
              placeholder="11:00"
              placeholderTextColor={colors.inkSoft}
            />
          </View>
          {slotError ? <Text style={styles.errorBoxInline}>{slotError}</Text> : null}
          <TouchableOpacity
            style={[styles.addSlotBtn, addingSlot && styles.btnDisabled]}
            onPress={handleAddSlot}
            disabled={addingSlot}
          >
            <Text style={styles.addSlotBtnText}>{addingSlot ? 'Agregando...' : 'Agregar horario'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  subview: {},
  sectionTitle: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.ink, marginBottom: 10 },
  card: {
    backgroundColor: colors.paperCard, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.md, overflow: 'hidden',
  },
  formPad: { padding: 18, gap: 14 },
  field: { gap: 6 },
  fieldLabel: {
    fontSize: 11.5, fontFamily: fonts.bodySemiBold, textTransform: 'uppercase',
    letterSpacing: 0.5, color: colors.inkSoft,
  },
  input: {
    fontFamily: fonts.body, fontSize: 13.5, paddingVertical: 10, paddingHorizontal: 12,
    borderWidth: 1, borderColor: colors.line, borderRadius: 7, backgroundColor: colors.paper, color: colors.ink,
  },
  inputDisabled: { opacity: 0.6 },
  textarea: { minHeight: 72, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1, borderColor: colors.line, borderRadius: 999,
    paddingVertical: 7, paddingHorizontal: 13, backgroundColor: colors.paper,
  },
  chipSelected: { backgroundColor: colors.sageSoft, borderColor: colors.sage },
  chipText: { fontSize: 12.5, fontFamily: fonts.bodySemiBold, color: colors.inkSoft },
  chipTextSelected: { color: colors.sage },
  saveRow: { padding: 18, paddingTop: 0 },
  saveBtn: { backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 12, alignItems: 'center' },
  saveBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13.5 },
  btnDisabled: { opacity: 0.6 },
  availDayRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  availDayLabel: { width: 84, fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.ink, paddingTop: 6 },
  availSlots: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  availEmpty: { fontSize: 12.5, color: colors.inkSoft, paddingTop: 6 },
  availPill: { backgroundColor: colors.amberSoft, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 },
  availPillText: { fontFamily: fonts.mono, fontSize: 12, color: '#8A5F14' },
  addSlotBar: { padding: 18, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.paper },
  addSlotRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pickerWrap: {
    flex: 1.3, borderWidth: 1, borderColor: colors.line, borderRadius: 7,
    overflow: 'hidden', backgroundColor: colors.paperCard,
  },
  picker: { color: colors.ink },
  timeInput: { flex: 1, textAlign: 'center' },
  toLabel: { fontSize: 12.5, color: colors.inkSoft },
  errorBoxInline: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 12.5, padding: 8, borderRadius: 7, marginTop: 10 },
  addSlotBtn: { backgroundColor: colors.sage, borderRadius: 7, paddingVertical: 10, alignItems: 'center', marginTop: 12 },
  addSlotBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7, margin: 16 },
  spinnerRow: { paddingVertical: 30, alignItems: 'center' },
});
