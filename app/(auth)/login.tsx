import { useState } from 'react';
import { View } from 'react-native';
import { Link } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TurnstileCaptcha } from '@/components/auth/TurnstileCaptcha';
import { env } from '@/lib/env';
import { toAppError } from '@/lib/errors';
import { signIn } from '@/services/auth.service';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const submit = async () => {
    if (!email || !password) return setError('Isi email dan kata sandi.');
    if (env.turnstileSiteKey && !captchaToken) return setError('Selesaikan verifikasi CAPTCHA terlebih dahulu.');
    setLoading(true);
    setError(null);
    try {
      await signIn(email, password, captchaToken ?? undefined); // AuthGate otomatis memindahkan ke dashboard
    } catch (e) {
      setError(toAppError(e).message);
    } finally {
      setLoading(false);
      setCaptchaToken(null);
      setCaptchaResetKey((key) => key + 1);
    }
  };

  return (
    <Screen bare>
      <View className="items-center pt-14">
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-3xl bg-primary">
          <Text variant="display-lg" className="text-primary-fixed">S</Text>
        </View>
        <Text variant="headline-lg" className="text-primary">Saku-in</Text>
        <Text variant="body-md" className="mt-1 text-center text-on-surface-variant">Catat uang saku, foto struk, saldo jelas.</Text>
      </View>

      <View className="gap-1 rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
        <Text variant="headline-md" className="mb-3">Masuk</Text>
        {error ? <View className="mb-3"><ErrorBanner message={error} /></View> : null}
        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="nama@email.com" />
        <Input label="Kata sandi" value={password} onChangeText={setPassword} secureTextEntry placeholder="Minimal 6 karakter" />
        {env.turnstileSiteKey ? (
          <TurnstileCaptcha
            siteKey={env.turnstileSiteKey}
            hostname={env.turnstileHostname}
            resetKey={captchaResetKey}
            onToken={setCaptchaToken}
          />
        ) : null}
        <Button label="Masuk" onPress={submit} loading={loading} />
      </View>

      <Link href="/(auth)/register" className="text-center">
        <Text variant="label-lg" className="text-primary">Belum punya akun? Daftar</Text>
      </Link>
    </Screen>
  );
}
