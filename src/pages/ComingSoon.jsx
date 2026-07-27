import { StyleSheet, Text, View } from 'react-native';
import Layout from '../components/Layout';
import { colors, fonts } from '../theme/tokens';

export default function ComingSoon({ title }) {
  return (
    <Layout>
      <View style={styles.view}>
        <Text style={styles.eyebrow}>Próximamente</Text>
        <Text style={styles.pageTitle}>{title}</Text>
        <Text style={styles.pageSub}>
          Este panel se construirá en la siguiente fase del proyecto.
        </Text>
      </View>
    </Layout>
  );
}

const styles = StyleSheet.create({
  view: { paddingTop: 30 },
  eyebrow: {
    fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.coral,
    fontFamily: fonts.bodySemiBold, marginBottom: 8,
  },
  pageTitle: { fontSize: 28, fontFamily: fonts.display, color: colors.ink, marginBottom: 6 },
  pageSub: { color: colors.inkSoft, fontSize: 14.5, lineHeight: 21 },
});
