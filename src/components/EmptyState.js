import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, shadows } from '../theme';

export default function EmptyState({ title, subtitle }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBubble}>
        <Text style={styles.icon}>◌</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 56,
    marginHorizontal: 18,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  iconBubble: {
    width: 62,
    height: 62,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  icon: {
    fontSize: 26,
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSoft,
    textAlign: 'center',
  },
});
