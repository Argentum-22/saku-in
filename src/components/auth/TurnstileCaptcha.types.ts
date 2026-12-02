export interface TurnstileCaptchaProps {
  siteKey: string;
  hostname: string;
  resetKey: number;
  onToken: (token: string | null) => void;
}
