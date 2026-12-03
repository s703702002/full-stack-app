import i18n from 'i18next';
import { useTranslation } from 'react-i18next';

export interface RecaptchaRenderParameters {
  sitekey: string;
  action?: string;
  theme?: 'light' | 'dark';
  size?: 'normal' | 'compact';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

interface ReCaptchaEnterprise {
  ready(callback: () => void): void;
  execute(siteKey: string, options: { action: string }): Promise<string>;
  render(container: HTMLElement, parameters: RecaptchaRenderParameters): number;
  reset(widgetId?: number): void;
}

type WindowWithRecaptcha = Window & {
  grecaptcha?: {
    enterprise?: ReCaptchaEnterprise;
  };
};

interface ResourceBundle {
  'zh-TW': Record<string, unknown>;
  'en-US': Record<string, unknown>;
}

export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

let scriptLoadPromise: Promise<void> | null = null;

function getEnterprise(): ReCaptchaEnterprise | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as WindowWithRecaptcha).grecaptcha?.enterprise;
}

/**
 * 共用載入器：若頁面尚未載入 reCAPTCHA script 則自動注入，已載入則直接複用
 */
function loadRecaptchaScript(renderParam: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (getEnterprise()) return Promise.resolve();
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="google.com/recaptcha/enterprise.js"]',
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener(
        'error',
        () => reject(new Error('reCAPTCHA script 載入失敗')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${renderParam}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('reCAPTCHA script 載入失敗'));
    };

    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * 共用就緒檢查：確保 script 載入完成且 grecaptcha.enterprise.ready 已觸發
 */
export async function ensureRecaptchaReady(
  mode: 'score' | 'checkbox' = 'explicit' as never,
): Promise<ReCaptchaEnterprise> {
  if (!RECAPTCHA_SITE_KEY) {
    throw new Error('缺少環境變數 VITE_RECAPTCHA_SITE_KEY');
  }

  const renderParam =
    mode === 'score' ? encodeURIComponent(RECAPTCHA_SITE_KEY) : 'explicit';

  await loadRecaptchaScript(renderParam);

  const enterprise = getEnterprise();
  if (!enterprise) {
    throw new Error('grecaptcha.enterprise 尚未初始化');
  }

  await new Promise<void>((resolve) => enterprise.ready(resolve));
  return enterprise;
}

/**
 * 【評分型專用】取得背景評估 token
 */
export async function getRecaptchaToken(action: string): Promise<string> {
  const enterprise = await ensureRecaptchaReady('score');
  return enterprise.execute(RECAPTCHA_SITE_KEY, { action });
}

/**
 * 【Checkbox 型專用】渲染「我不是機器人」勾選框
 */
export async function renderRecaptchaCheckbox(
  container: HTMLElement,
  options: Omit<RecaptchaRenderParameters, 'sitekey'>,
  isCancelled?: () => boolean,
): Promise<number | null> {
  const enterprise = await ensureRecaptchaReady('checkbox');

  // 若等待 ready 期間元件已被 StrictMode 卸載，直接中止，不要重複 render
  if (isCancelled?.()) return null;

  container.innerHTML = '';
  return enterprise.render(container, {
    sitekey: RECAPTCHA_SITE_KEY,
    ...options,
  });
}

/**
 * 【Checkbox 型專用】重置勾選框狀態
 */
export function resetRecaptchaWidget(widgetId: number | null): void {
  if (widgetId === null) return;
  getEnterprise()?.reset(widgetId);
}

/**
 * 傳入命名空間與語系檔，自動搞定所有安全檢查、Module 級動態注入，並吐出對應的 useTrans Hook。
 */
export function createTranslation(ns: string, locales: ResourceBundle) {
  try {
    if (
      i18n &&
      typeof i18n.hasResourceBundle === 'function' &&
      i18n.isInitialized
    ) {
      if (!i18n.hasResourceBundle('zh-TW', ns)) {
        i18n.addResourceBundle('zh-TW', ns, locales['zh-TW'], true, true);
      }
      if (!i18n.hasResourceBundle('en-US', ns)) {
        i18n.addResourceBundle('en-US', ns, locales['en-US'], true, true);
      }
    }
  } catch (e) {
    console.warn(
      `[i18n-factory] Failed to pre-inject resources for namespace: ${ns}`,
      e,
    );
  }

  return function useTrans() {
    return useTranslation(ns);
  };
}
