import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadows } from '../theme';
import { translateCategory } from '../utils/productTranslations';

export default function ProductCard({ product, onPress }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.thumbnail || 'https://via.placeholder.com/300x200?text=MiniStock' }}
          style={styles.image}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>

        <Text style={styles.category} numberOfLines={1}>
          {translateCategory(product.category)}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>R$ {Number(product.price || 0).toFixed(2)}</Text>
          <View style={styles.stockBadge}>
            <Text style={styles.stock}>Estoque: {product.stock ?? 0}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    marginHorizontal: 16,
    marginTop: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  imageWrap: {
    padding: 10,
    paddingBottom: 0,
  },
  image: {
    width: '100%',
    height: 164,
    borderRadius: radii.md,
  },
  info: {
    padding: 13,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  category: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textSoft,
    textTransform: 'capitalize',
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  stockBadge: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stock: {
    fontSize: 12,
    color: colors.textSoft,
    fontWeight: '600',
  },
});
