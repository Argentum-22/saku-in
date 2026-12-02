import { useMemo } from 'react';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { TurnstileCaptchaProps } from './TurnstileCaptcha.types';

export function TurnstileCaptcha({ siteKey, hostname, resetKey, onToken }: TurnstileCaptchaProps) {
  const source = useMemo(() => {
    const html = `<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0;background:transparent">
    <div id="turnstile"></div>
    <script>
      function postToken(token) {
        window.ReactNativeWebView.postMessage(token || '');
      }
      function renderTurnstile() {
        window.turnstile.render('#turnstile', {
          sitekey: ${JSON.stringify(siteKey)},
          callback: postToken,
          'expired-callback': function() { postToken(''); },
          'error-callback': function() { postToken(''); }
        });
      }
      var script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = renderTurnstile;
      script.onerror = function() { postToken(''); };
      document.head.appendChild(script);
    </script>
  </body>
</html>`;
    return { html, baseUrl: `https://${hostname}` };
  }, [hostname, siteKey]);

  const handleMessage = (event: WebViewMessageEvent) => {
    onToken(event.nativeEvent.data || null);
  };

  return (
    <WebView
      key={resetKey}
      source={source}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      onMessage={handleMessage}
      onError={() => onToken(null)}
      style={{ height: 70, backgroundColor: 'transparent' }}
    />
  );
}
