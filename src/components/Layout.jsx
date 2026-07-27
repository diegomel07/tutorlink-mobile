import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { colors, fonts } from '../theme/tokens';

const ROLE_LABEL = { STUDENT: 'Estudiante', TUTOR: 'Tutor', ADMIN: 'Administrador' };

export default function Layout({ children, scroll = true }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const Body = scroll ? ScrollView : View;
  const bodyProps = scroll
    ? { contentContainerStyle: styles.scrollContent, keyboardShouldPersistTaps: 'handled' }
    : { style: styles.scrollContent };

  return (
    <View style={styles.app}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>T</Text>
          </View>
          <View>
            <Text style={styles.brandName}>TutorLink</Text>
            <Text style={styles.brandSub}>
              {user ? `Panel del ${ROLE_LABEL[user.role].toLowerCase()}` : ''}
            </Text>
          </View>
        </View>
        {user && (
          <View style={styles.headerRight}>
            <Text style={styles.userChip} numberOfLines={1}>{user.full_name}</Text>
            <TouchableOpacity onPress={handleLogout}>
              <Text style={styles.logoutLink}>Cerrar sesión</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Body {...bodyProps}>
        {children}
        <View style={styles.footer}>
          <Text style={styles.footerText}>TutorLink</Text>
          <Text style={[styles.footerText, { fontFamily: fonts.mono }]}>v0.1 · MVP Estudiante</Text>
        </View>
      </Body>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.paper },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40, flexGrow: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.paper,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-3deg' }],
    marginRight: 10,
  },
  brandMarkText: { color: colors.amber, fontFamily: fonts.display, fontSize: 18 },
  brandName: { fontFamily: fonts.display, fontSize: 20, color: colors.ink },
  brandSub: {
    fontSize: 11,
    color: colors.inkSoft,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: -2,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 14, maxWidth: 160 },
  userChip: { fontSize: 13, color: colors.inkSoft, fontFamily: fonts.bodySemiBold, marginRight: 14 },
  logoutLink: { fontSize: 12.5, color: colors.coral, fontFamily: fonts.bodySemiBold },
  footer: {
    marginTop: 60,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: { fontSize: 11.5, color: colors.inkSoft },
});
