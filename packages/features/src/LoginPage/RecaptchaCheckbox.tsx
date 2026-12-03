import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { renderRecaptchaCheckbox, resetRecaptchaWidget } from '../utils';

export interface RecaptchaCheckboxRef {
  reset: () => void;
}

interface RecaptchaCheckboxProps {
  action?: string;
  onVerify: (token: string) => void;
  onExpire?: () => void;
}

export const RecaptchaCheckbox = forwardRef<
  RecaptchaCheckboxRef,
  RecaptchaCheckboxProps
>(function RecaptchaCheckbox({ action = 'LOGIN', onVerify, onExpire }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);

  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  onVerifyRef.current = onVerify;
  onExpireRef.current = onExpire;

  useImperativeHandle(ref, () => ({
    reset() {
      resetRecaptchaWidget(widgetIdRef.current);
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    renderRecaptchaCheckbox(
      container,
      {
        action,
        callback: (token) => onVerifyRef.current(token),
        'expired-callback': () => onExpireRef.current?.(),
      },
      () => cancelled,
    )
      .then((widgetId) => {
        if (!cancelled && widgetId !== null) {
          widgetIdRef.current = widgetId;
        }
      })
      .catch((err) => {
        console.error('[reCAPTCHA] 渲染失敗:', err);
      });

    return () => {
      cancelled = true;
      container.innerHTML = '';
      widgetIdRef.current = null;
    };
  }, [action]);

  return <div ref={containerRef} />;
});
