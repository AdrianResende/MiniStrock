import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useProducts } from '../contexts/ProductsContext';
import { colors, fonts, radii, shadows } from '../theme';

const defaultForm = {
  title: '',
  description: '',
  price: '',
  category: '',
  stock: '',
};

function parseFlexiblePrice(value) {
  let normalized = value.trim().replace(/\s+/g, '');

  if (!normalized) {
    return Number.NaN;
  }

  const hasComma = normalized.includes(',');
  const hasDot = normalized.includes('.');

  if (hasComma && hasDot) {
    const commaIndex = normalized.lastIndexOf(',');
    const dotIndex = normalized.lastIndexOf('.');
    const commaIsDecimal = commaIndex > dotIndex;

    if (commaIsDecimal) {
      normalized = normalized.replace(/\./g, '');
      normalized = normalized.replace(',', '.');
    } else {
      normalized = normalized.replace(/,/g, '');
    }
  } else if (hasComma) {
    const parts = normalized.split(',');
    const decimalPart = parts[parts.length - 1];

    if (decimalPart.length === 3 && parts.length > 1) {
      normalized = parts.join('');
    } else {
      normalized = normalized.replace(/,/g, '.');
    }
  } else if (hasDot) {
    const parts = normalized.split('.');
    const decimalPart = parts[parts.length - 1];

    if (decimalPart.length === 3 && parts.length > 1) {
      normalized = parts.join('');
    }
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function ProductFormScreen({ route, navigation }) {
  const productId = route.params?.productId;
  const isEditMode = Boolean(productId);

  const { getById, create, update } = useProducts();

  const [form, setForm] = useState(defaultForm);
  const [loadingProduct, setLoadingProduct] = useState(isEditMode);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      title: isEditMode ? 'Editar Produto' : 'Novo Produto',
    });
  }, [navigation, isEditMode]);

  useEffect(() => {
    async function loadForEdit() {
      if (!isEditMode) {
        return;
      }

      try {
        const product = await getById(productId);

        setForm({
          title: product.title || '',
          description: product.description || '',
          price: String(product.price ?? ''),
          category: product.category || '',
          stock: String(product.stock ?? ''),
        });
      } catch (err) {
        Alert.alert('Erro', err.message || 'Não foi possível carregar o produto.');
        navigation.goBack();
      } finally {
        setLoadingProduct(false);
      }
    }

    loadForEdit();
  }, [isEditMode, getById, productId, navigation]);

  const formValid = useMemo(() => {
    return (
      form.title.trim() &&
      form.description.trim() &&
      form.category.trim() &&
      form.price.trim() &&
      form.stock.trim()
    );
  }, [form]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    if (!formValid) {
      Alert.alert('Validação', 'Preencha todos os campos obrigatórios.');
      return;
    }

    const parsedPrice = parseFlexiblePrice(form.price);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: parsedPrice,
      category: form.category.trim(),
      stock: Number(form.stock),
    };

    if (Number.isNaN(payload.price) || Number.isNaN(payload.stock)) {
      Alert.alert('Validação', 'Preço e estoque devem ser numéricos.');
      return;
    }

    setSaving(true);

    try {
      if (isEditMode) {
        await update(productId, payload);
      } else {
        await create(payload);
      }

      navigation.goBack();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao salvar produto.');
    } finally {
      setSaving(false);
    }
  }

  if (loadingProduct) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0f766e" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.heroTitle}>{isEditMode ? 'Atualize o produto' : 'Cadastre novo produto'}</Text>
          <Text style={styles.heroSubtitle}>Preencha os dados para manter o catálogo organizado</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Título</Text>
            <TextInput style={styles.input} value={form.title} onChangeText={(v) => updateField('title', v)} />

            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={form.description}
              multiline
              numberOfLines={4}
              onChangeText={(v) => updateField('description', v)}
            />

            <Text style={styles.label}>Preço</Text>
            <TextInput
              style={styles.input}
              value={form.price}
              keyboardType="decimal-pad"
              onChangeText={(v) => updateField('price', v)}
            />

            <Text style={styles.label}>Categoria</Text>
            <TextInput
              style={styles.input}
              value={form.category}
              onChangeText={(v) => updateField('category', v)}
            />

            <Text style={styles.label}>Estoque</Text>
            <TextInput
              style={styles.input}
              value={form.stock}
              keyboardType="number-pad"
              onChangeText={(v) => updateField('stock', v)}
            />
          </View>

          <Pressable style={styles.saveButton} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.saveText}>Salvar produto</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  heroTitle: {
    fontFamily: fonts.title,
    fontSize: 30,
    color: colors.text,
  },
  heroSubtitle: {
    marginTop: 4,
    color: colors.textSoft,
    fontSize: 14,
    marginBottom: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    ...shadows.card,
  },
  label: {
    marginBottom: 6,
    marginTop: 11,
    fontWeight: '600',
    color: colors.textSoft,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: '#fbfdff',
    color: colors.text,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  textArea: {
    textAlignVertical: 'top',
    minHeight: 94,
  },
  saveButton: {
    marginTop: 20,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    ...shadows.floating,
  },
  saveText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.2,
  },
});
