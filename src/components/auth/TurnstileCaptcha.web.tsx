import { Turnstile } from '@marsidev/react-turnstile';
import type { TurnstileCaptchaProps } from './TurnstileCaptcha.types';

export function TurnstileCaptcha({ siteKey, resetKey, onToken }: TurnstileCaptchaProps) {
  return (
    <Turnstile
      key={resetKey}
      siteKey={siteKey}
      onSuccess={onToken}
      onExpire={() => onToken(null)}
      onError={() => onToken(null)}
    />
  );
}
