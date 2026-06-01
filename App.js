import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { ProductsProvider } from './src/contexts/ProductsContext';
import LoginScreen from './src/screens/LoginScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import ProductFormScreen from './src/screens/ProductFormScreen';
import ProductListScreen from './src/screens/ProductListScreen';
import Loading from './src/components/Loading';
import { colors, fonts, radii } from './src/theme';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { isAuthenticated, bootLoading } = useAuth();

  if (bootLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Loading />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />

      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: true,
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTitleStyle: {
            color: colors.text,
            fontFamily: fonts.title,
            fontWeight: '700',
            fontSize: 21,
          },
          headerTintColor: colors.primaryDark,
          headerTitleAlign: 'left',
          headerBackButtonDisplayMode: 'minimal',
          headerRightContainerStyle: {
            paddingRight: 8,
          },
          headerLeftContainerStyle: {
            paddingLeft: 6,
          },
          headerBackgroundContainerStyle: {
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            borderBottomLeftRadius: radii.md,
            borderBottomRightRadius: radii.md,
            overflow: 'hidden',
          },
          contentStyle: {
            backgroundColor: colors.bg,
          },
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{
              title: 'Acesso MiniStock',
              headerBackVisible: false,
            }}
          />
        ) : (
          <>
            <Stack.Screen
              name="ProductList"
              component={ProductListScreen}
              options={{ title: 'Produtos' }}
            />
            <Stack.Screen
              name="ProductDetail"
              component={ProductDetailScreen}
              options={{ title: 'Detalhes do Produto' }}
            />
            <Stack.Screen
              name="ProductForm"
              component={ProductFormScreen}
              options={{ title: 'Produto' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProductsProvider>
        <RootNavigator />
      </ProductsProvider>
    </AuthProvider>
  );
}
