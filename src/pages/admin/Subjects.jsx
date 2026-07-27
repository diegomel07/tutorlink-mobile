import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { colors, fonts, radius } from '../../theme/tokens';

export default function Subjects() {
  const { token } = useAuth();
  const showToast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const result = await api.listSubjects();
      setSubjects(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    setCreating(true);
    try {
      await api.createSubject({ name }, token);
      showToast(`Materia "${name}" agregada al catálogo`);
      setNewName('');
      await load();
    } catch (err) {
      showToast(err.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <View>
      <View style={styles.card}>
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            placeholder="Ej. Cálculo I, Inglés, Física..."
            placeholderTextColor={colors.inkSoft}
            onSubmitEditing={handleCreate}
          />
          <TouchableOpacity
            style={[styles.addBtn, (creating || !newName.trim()) && styles.btnDisabled]}
            onPress={handleCreate}
            disabled={creating || !newName.trim()}
          >
            <Text style={styles.addBtnText}>{creating ? 'Agregando...' : 'Agregar'}</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.spinnerRow}>
            <ActivityIndicator color={colors.ink} />
          </View>
        )}
        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        {!loading && !error && (
          subjects.length === 0 ? (
            <Text style={styles.empty}>Aún no hay materias en el catálogo. Agrega la primera arriba.</Text>
          ) : (
            <View style={styles.chipRow}>
              {subjects.map((s) => (
                <View key={s.id} style={styles.chip}>
                  <Text style={styles.chipText}>{s.name}</Text>
                </View>
              ))}
            </View>
          )
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paperCard, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.md, padding: 18, gap: 14,
  },
  addRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1, fontFamily: fonts.body, fontSize: 13.5, paddingVertical: 10, paddingHorizontal: 12,
    borderWidth: 1, borderColor: colors.line, borderRadius: 7, backgroundColor: colors.paper, color: colors.ink,
  },
  addBtn: { backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 10, paddingHorizontal: 16, justifyContent: 'center' },
  addBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  btnDisabled: { opacity: 0.6 },
  spinnerRow: { paddingVertical: 16, alignItems: 'center' },
  empty: { textAlign: 'center', color: colors.inkSoft, fontSize: 13.5, paddingVertical: 10 },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: colors.sageSoft, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 13,
  },
  chipText: { color: colors.sage, fontSize: 12.5, fontFamily: fonts.bodySemiBold },
});
