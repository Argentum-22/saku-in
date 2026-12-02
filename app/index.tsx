import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/(tabs)" />; // AuthGate akan mengalihkan ke login bila belum masuk
}
