import { Stack } from 'expo-router';

// Header kustom (BackHeader) dipasang di dalam layar agar sama dengan halaman Catat.
export default function ReviewLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
