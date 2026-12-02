import '../global.css';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, useWindowDimensions, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';

/** Penjaga rute: belum login -> (auth); sudah login -> (tabs). Logika sama seperti sebelumnya. */
function AuthGate() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!session && !inAuthGroup) router.replace('/(auth)/login');
    else if (session && inAuthGroup) router.replace('/(tabs)');
  }, [session, loading, segments, router]);

  if (loading) {
    return <View className="flex-1 items-center justify-center bg-surface"><ActivityIndicator color="#0A6E22" /></View>;
  }
  return <Slot />;
}

export default function RootLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 1024;
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
  });

  if (!fontsLoaded) {
    return <View className="flex-1 items-center justify-center bg-surface"><ActivityIndicator color="#0A6E22" /></View>;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View className="flex-1 items-center bg-[#E4E1D4]">
        <View
          className="flex-1 overflow-hidden bg-surface"
          style={{
            width: '100%',
            maxWidth: isDesktop ? 1600 : 480,
            ...(Platform.OS === 'web' && !isDesktop
              ? { boxShadow: '0 0 60px rgba(15, 23, 42, 0.14)' }
              : {}),
          }}
        >
          <AuthProvider>
            <AuthGate />
          </AuthProvider>
        </View>
      </View>
    </SafeAreaProvider>
  );
}
