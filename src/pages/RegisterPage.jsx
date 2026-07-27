import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { roleHome } from './LoginPage';
import { colors, fonts, radius } from '../theme/tokens';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', role: 'STUDENT',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit() {
    setError('');
    setSubmitting(true);
    try {
      const user = await register(form);
      router.replace(roleHome(user.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.wrap}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>T</Text>
          </View>
          <View>
            <Text style={styles.brandName}>TutorLink</Text>
            <Text style={styles.brandSub}>Crear cuenta</Text>
          </View>
        </View>

        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        <View style={styles.field}>
          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            style={styles.input}
            value={form.full_name}
            onChangeText={(v) => update('full_name', v)}
            autoFocus
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Correo</Text>
          <TextInput
            style={styles.input}
            value={form.email}
            onChangeText={(v) => update('email', v)}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Contraseña (mín. 8 caracteres)</Text>
          <TextInput
            style={styles.input}
            value={form.password}
            onChangeText={(v) => update('password', v)}
            secureTextEntry
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Quiero registrarme como</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={form.role}
              onValueChange={(v) => update('role', v)}
              style={styles.picker}
            >
              <Picker.Item label="Estudiante" value="STUDENT" />
              <Picker.Item label="Tutor" value="TUTOR" />
            </Picker>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.primaryBtn, submitting && styles.btnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Text style={styles.primaryBtnText}>{submitting ? 'Creando cuenta...' : 'Crear cuenta'}</Text>
        </TouchableOpacity>

        <View style={styles.switchRow}>
          <Text style={styles.switchText}>¿Ya tienes cuenta? </Text>
          <Link href="/login">
            <Text style={styles.switchLink}>Inicia sesión</Text>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper, padding: 20 },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.paperCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 32,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22, justifyContent: 'center' },
  brandMark: {
    width: 34, height: 34, borderRadius: 8, backgroundColor: colors.ink,
    alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-3deg' }], marginRight: 10,
  },
  brandMarkText: { color: colors.amber, fontFamily: fonts.display, fontSize: 18 },
  brandName: { fontFamily: fonts.display, fontSize: 20, color: colors.ink, textAlign: 'center' },
  brandSub: { fontSize: 12, color: colors.inkSoft, textAlign: 'center', marginTop: 2 },
  field: { gap: 6, marginBottom: 14 },
  label: { fontSize: 12, fontFamily: fonts.bodySemiBold, color: colors.inkSoft },
  input: {
    fontFamily: fonts.body, paddingVertical: 10, paddingHorizontal: 12,
    borderWidth: 1, borderColor: colors.line, borderRadius: 7, fontSize: 13.5, color: colors.ink,
  },
  pickerWrap: { borderWidth: 1, borderColor: colors.line, borderRadius: 7, overflow: 'hidden' },
  picker: { color: colors.ink },
  primaryBtn: { backgroundColor: colors.ink, borderRadius: 7, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  primaryBtnText: { color: colors.paper, fontFamily: fonts.bodySemiBold, fontSize: 13.5 },
  btnDisabled: { opacity: 0.6 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' },
  switchText: { fontSize: 13, color: colors.inkSoft },
  switchLink: { fontSize: 13, color: colors.coral, fontFamily: fonts.bodySemiBold },
  errorBox: { backgroundColor: colors.coralSoft, color: colors.coral, fontSize: 13, padding: 10, borderRadius: 7, marginBottom: 14 },
});
