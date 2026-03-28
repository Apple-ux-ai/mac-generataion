import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import zhCN from './locales/zh-CN.json';
import enUS from './locales/en-US.json';
import ar from './locales/ar.json';
import bn from './locales/bn.json';
import de from './locales/de.json';
import es from './locales/es.json';
import fa from './locales/fa.json';
import fr from './locales/fr.json';
import he from './locales/he.json';
import hi from './locales/hi.json';
import id from './locales/id.json';
import it from './locales/it.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import ms from './locales/ms.json';
import nl from './locales/nl.json';
import pl from './locales/pl.json';
import pt from './locales/pt.json';
import ptBR from './locales/pt-BR.json';
import ru from './locales/ru.json';
import sw from './locales/sw.json';
import ta from './locales/ta.json';
import th from './locales/th.json';
import tl from './locales/tl.json';
import tr from './locales/tr.json';
import uk from './locales/uk.json';
import ur from './locales/ur.json';
import vi from './locales/vi.json';
import zhTW from './locales/zh-TW.json';

const STORAGE_KEY = 'app_language';
export const defaultNS = 'common';

export const supportedLanguages = [
  'zh-CN', 'en-US', 'en', 'zh-TW', 'ar', 'bn', 'de', 'es', 'fa', 'fr', 'he', 'hi',
  'id', 'it', 'ja', 'ko', 'ms', 'nl', 'pl', 'pt', 'pt-BR', 'ru', 'sw', 'ta', 'th',
  'tl', 'tr', 'uk', 'ur', 'vi',
] as const;

export const resources = {
  'zh-CN': { [defaultNS]: zhCN },
  'en-US': { [defaultNS]: enUS },
  'en': { [defaultNS]: enUS },
  'zh-TW': { [defaultNS]: zhTW },
  'ar': { [defaultNS]: ar },
  'bn': { [defaultNS]: bn },
  'de': { [defaultNS]: de },
  'es': { [defaultNS]: es },
  'fa': { [defaultNS]: fa },
  'fr': { [defaultNS]: fr },
  'he': { [defaultNS]: he },
  'hi': { [defaultNS]: hi },
  'id': { [defaultNS]: id },
  'it': { [defaultNS]: it },
  'ja': { [defaultNS]: ja },
  'ko': { [defaultNS]: ko },
  'ms': { [defaultNS]: ms },
  'nl': { [defaultNS]: nl },
  'pl': { [defaultNS]: pl },
  'pt': { [defaultNS]: pt },
  'pt-BR': { [defaultNS]: ptBR },
  'ru': { [defaultNS]: ru },
  'sw': { [defaultNS]: sw },
  'ta': { [defaultNS]: ta },
  'th': { [defaultNS]: th },
  'tl': { [defaultNS]: tl },
  'tr': { [defaultNS]: tr },
  'uk': { [defaultNS]: uk },
  'ur': { [defaultNS]: ur },
  'vi': { [defaultNS]: vi },
} as const;

const savedLang = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
const initialLanguage = savedLang && supportedLanguages.includes(savedLang as any) ? savedLang : 'zh-CN';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: initialLanguage,
    fallbackLng: ['en', 'en-US', 'zh-CN'],
    defaultNS,
    ns: [defaultNS],
    interpolation: {
      escapeValue: false,
    },
    returnEmptyString: false,
    keySeparator: '.',
  });

i18n.on('languageChanged', (lng) => {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, lng);
  }
});

export default i18n;
