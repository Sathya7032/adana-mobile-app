import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(login)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="category" options={{ headerShown: false }} />
          <Stack.Screen name="AddEditAddress" options={{ headerShown: false }} />
          <Stack.Screen name="AddressScreen" options={{ headerShown: false }} />
          <Stack.Screen name="NotificationScreen" options={{ headerShown: false }} />
          <Stack.Screen name="ChangePassword" options={{ headerShown: false }} />
          <Stack.Screen name="ForgotPassword" options={{ headerShown: false }} />
          <Stack.Screen
            name="ProductDetailScreen"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="cart" options={{ headerShown: false }} />
          <Stack.Screen name="AddCustomerAddressScreen" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
