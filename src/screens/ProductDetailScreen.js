import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import { useProducts } from '../contexts/ProductsContext';
import { colors, fonts, radii, shadows } from '../theme';
import { translateCategory } from '../utils/productTranslations';

export default function ProductDetailScreen({ route, navigation }) {
  const { productId } = route.params;
  const { getById, remove } = useProducts();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getById(productId);
      setProduct(response);
    } catch (err) {
      setError(err.message || 'Falha ao carregar o produto.');
    } finally {
      setLoading(false);
    }
  }, [getById, productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  function confirmDelete() {
    Alert.alert('Excluir produto', 'Deseja realmente excluir este produto?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await remove(productId);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Erro', err.message);
          }
        },
      },
    ]);
  }

  if (loading) {
    return <Loading />;
  }

  if (error || !product) {
    return <EmptyState title="Não foi possível carregar" subtitle={error} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.imageCard}>
          <Image
            source={{ uri: product.thumbnail || 'https://via.placeholder.com/600x400?text=MiniStock' }}
            style={styles.image}
          />
        </View>

        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.infoGrid}>
          <Info label="Preço" value={`R$ ${Number(product.price || 0).toFixed(2)}`} />
          <Info label="Estoque" value={String(product.stock ?? 0)} />
          <Info label="Categoria" value={translateCategory(product.category) || '-'} />
        </View>

        <Pressable
          style={styles.editButton}
          onPress={() => navigation.navigate('ProductForm', { productId })}
        >
          <Text style={styles.editText}>Editar produto</Text>
        </Pressable>

        <Pressable style={styles.deleteButton} onPress={confirmDelete}>
          <Text style={styles.deleteText}>Excluir produto</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Info({ label, value }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    padding: 16,
    backgroundColor: colors.bg,
    paddingBottom: 28,
  },
  imageCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    ...shadows.card,
  },
  image: {
    width: '100%',
    height: 240,
    borderRadius: radii.md,
  },
  title: {
    marginTop: 16,
    fontFamily: fonts.title,
    fontSize: 30,
    color: colors.text,
  },
  description: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSoft,
  },
  infoGrid: {
    marginTop: 16,
    gap: 10,
  },
  infoBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    ...shadows.card,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSoft,
    fontWeight: '600',
  },
  infoValue: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    textTransform: 'capitalize',
  },
  editButton: {
    marginTop: 20,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    paddingVertical: 13,
    ...shadows.floating,
  },
  editText: {
    color: '#ffffff',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  deleteButton: {
    marginTop: 10,
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.md,
    alignItems: 'center',
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#f7b4b4',
  },
  deleteText: {
    color: colors.danger,
    fontWeight: '700',
  },
});
