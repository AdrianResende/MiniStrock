import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useProducts } from '../contexts/ProductsContext';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';
import { colors, fonts, radii, shadows } from '../theme';
import { translateCategory } from '../utils/productTranslations';

export default function ProductListScreen({ navigation }) {
  const { logout } = useAuth();
  const {
    items,
    categories,
    query,
    category,
    loading,
    refreshing,
    error,
    hasMore,
    loadInitialData,
    loadMore,
    refresh,
    applyFilters,
  } = useProducts();

  const [searchText, setSearchText] = useState(query);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View>
          <Text style={styles.headerTitle}>MiniStock</Text>
          <Text style={styles.headerSubtitle}>Painel de produtos</Text>
        </View>
      ),
      headerRight: () => (
        <Pressable style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Sair</Text>
        </Pressable>
      ),
    });
  }, [navigation, logout]);

  useEffect(() => {
    loadInitialData();
  }, []);

  async function handleSearch() {
    await applyFilters({ nextQuery: searchText, nextCategory: category });
  }

  async function handleCategoryChange(nextCategory) {
    await applyFilters({ nextCategory, nextQuery: searchText });
  }

  async function handleClearFilters() {
    setSearchText('');
    await applyFilters({ nextQuery: '', nextCategory: 'all' });
  }

  const categoryList = useMemo(() => ['all', ...categories], [categories]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.filtersPanel}>
        <View style={styles.filtersHeaderRow}>
          <Text style={styles.filtersTitle}>Filtros</Text>
          {(category !== 'all' || query.trim() || searchText.trim()) ? (
            <Pressable style={styles.clearButton} onPress={handleClearFilters}>
              <Text style={styles.clearButtonText}>Limpar</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrap}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Buscar por produto"
              placeholderTextColor="#7b8ba1"
              returnKeyType="search"
              onSubmitEditing={handleSearch}
            />
          </View>
          <Pressable style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Buscar</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {categoryList.map((item) => {
            const selected = item === category;
            const label = item === 'all' ? 'Todas' : translateCategory(item);

            return (
              <Pressable
                key={item}
                style={[styles.categoryChip, selected && styles.categoryChipSelected]}
                onPress={() => handleCategoryChange(item)}
              >
                <Text
                  style={[styles.categoryText, selected && styles.categoryTextSelected]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.2}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <EmptyState
              title="Nenhum produto encontrado"
              subtitle="Tente outro termo de busca ou categoria."
            />
          )
        }
        ListFooterComponent={
          hasMore && items.length > 0 ? (
            <View style={styles.footerLoading}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : null
        }
        contentContainerStyle={styles.listContent}
      />

      <Pressable style={styles.fab} onPress={() => navigation.navigate('ProductForm')}>
        <Text style={styles.fabText}>Novo</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerTitle: {
    fontFamily: fonts.title,
    color: colors.text,
    fontSize: 20,
    lineHeight: 21,
  },
  headerSubtitle: {
    color: colors.textSoft,
    fontSize: 11,
    marginTop: 2,
  },
  filtersPanel: {
    marginHorizontal: 14,
    marginTop: 10,
    marginBottom: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingVertical: 10,
    ...shadows.card,
  },
  filtersHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  filtersTitle: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.2,
  },
  clearButton: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#f8fafc',
  },
  clearButtonText: {
    color: colors.textSoft,
    fontWeight: '700',
    fontSize: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingTop: 4,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: '#fbfdff',
    paddingHorizontal: 10,
  },
  searchIcon: {
    color: colors.textSoft,
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 8,
    minHeight: 46,
    color: colors.text,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    ...shadows.card,
  },
  searchButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  categories: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 8,
  },
  categoryChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    maxWidth: 160,
  },
  categoryChipSelected: {
    borderColor: colors.primary,
    backgroundColor: '#d7edf2',
  },
  categoryText: {
    color: colors.textSoft,
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  errorText: {
    marginHorizontal: 16,
    marginBottom: 2,
    color: colors.danger,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 124,
  },
  loadingContainer: {
    paddingTop: 56,
  },
  footerLoading: {
    paddingVertical: 16,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    minWidth: 82,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    ...shadows.floating,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: colors.surface,
  },
  logoutText: {
    color: colors.textSoft,
    fontWeight: '700',
    fontSize: 12,
  },
});
