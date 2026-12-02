import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

const FRAME_H = 210;

/** Pembidik gelap ala mockup Scan: panduan, 4 sudut lime, garis laser bergerak, status. */
export function ScanViewfinder({ status }: { status: string }) {
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: FRAME_H - 4, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(y, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [y]);

  const corner = 'absolute h-6 w-6 border-primary-fixed';
  return (
    <View className="h-[360px] items-center justify-between overflow-hidden bg-inverse-surface p-space-md">
      <LinearGradient
        colors={['rgba(18,48,27,0.85)', 'rgba(18,48,27,0.2)', 'rgba(18,48,27,0.95)']}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
        pointerEvents="none"
      />

      <View className="z-10 flex-row items-center gap-space-xs rounded-full bg-inverse-surface/80 px-space-md py-1.5">
        <Icon name="document-scanner" size={18} color={colors.primaryFixed} />
        <Text variant="body-sm" className="text-inverse-on-surface">Posisikan struk kasir di dalam kotak</Text>
      </View>

      <View className="z-10 my-auto w-[84%] max-w-[320px]" style={{ height: FRAME_H }}>
        <View className={`${corner} -left-1 -top-1 rounded-tl-lg border-l-4 border-t-4`} />
        <View className={`${corner} -right-1 -top-1 rounded-tr-lg border-r-4 border-t-4`} />
        <View className={`${corner} -bottom-1 -left-1 rounded-bl-lg border-b-4 border-l-4`} />
        <View className={`${corner} -bottom-1 -right-1 rounded-br-lg border-b-4 border-r-4`} />
        <Animated.View
          className="absolute left-1 right-1 h-0.5 bg-primary-fixed"
          style={{ transform: [{ translateY: y }], shadowColor: colors.primaryFixed, shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } }}
        />
        <View className="absolute bottom-2 left-2 right-2 flex-row items-center justify-between rounded-lg bg-inverse-surface/85 px-2.5 py-1">
          <View className="flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full bg-primary-fixed" />
            <Text variant="label-sm" className="text-primary-fixed">{status}</Text>
          </View>
        </View>
      </View>

      <View className="z-10 mb-1 flex-row items-center gap-1 rounded-full bg-primary-container/80 px-3 py-1">
        <Icon name="auto-awesome" size={14} color={colors.onPrimaryContainer} />
        <Text variant="label-sm" className="text-on-primary-container">AI Scanner Aktif</Text>
      </View>
    </View>
  );
}
