import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import arEG from 'antd/locale/ar_EG'
import bnBD from 'antd/locale/bn_BD'
import deDE from 'antd/locale/de_DE'
import esES from 'antd/locale/es_ES'
import faIR from 'antd/locale/fa_IR'
import frFR from 'antd/locale/fr_FR'
import heIL from 'antd/locale/he_IL'
import hiIN from 'antd/locale/hi_IN'
import idID from 'antd/locale/id_ID'
import itIT from 'antd/locale/it_IT'
import jaJP from 'antd/locale/ja_JP'
import koKR from 'antd/locale/ko_KR'
import msMY from 'antd/locale/ms_MY'
import nlNL from 'antd/locale/nl_NL'
import plPL from 'antd/locale/pl_PL'
import ptBR from 'antd/locale/pt_BR'
import ptPT from 'antd/locale/pt_PT'
import ruRU from 'antd/locale/ru_RU'
import taIN from 'antd/locale/ta_IN'
import thTH from 'antd/locale/th_TH'
import trTR from 'antd/locale/tr_TR'
import ukUA from 'antd/locale/uk_UA'
import urPK from 'antd/locale/ur_PK'
import viVN from 'antd/locale/vi_VN'
import zhTW from 'antd/locale/zh_TW'
import App from './App'
import './i18n'
import './style.scss'
import i18n from './i18n'

const antdLocaleMap: Record<string, typeof enUS> = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'en': enUS,
  'zh-TW': zhTW,
  'ar': arEG,
  'bn': bnBD,
  'de': deDE,
  'es': esES,
  'fa': faIR,
  'fr': frFR,
  'he': heIL,
  'hi': hiIN,
  'id': idID,
  'it': itIT,
  'ja': jaJP,
  'ko': koKR,
  'ms': msMY,
  'nl': nlNL,
  'pl': plPL,
  'pt': ptPT,
  'pt-BR': ptBR,
  'ru': ruRU,
  'ta': taIN,
  'th': thTH,
  'tr': trTR,
  'uk': ukUA,
  'ur': urPK,
  'vi': viVN,
}

function getAntdLocale(lng: string): typeof enUS {
  return antdLocaleMap[lng] ?? enUS
}

// 禁止缩放
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '-' || e.key === '0' || e.key === '+')) {
    e.preventDefault();
  }
});

document.addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
  }
}, { passive: false });

function RootProvider() {
  const [locale, setLocale] = useState(() => getAntdLocale(i18n.language));

  useEffect(() => {
    const handler = () => setLocale(getAntdLocale(i18n.language));
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, []);

  return (
    <ConfigProvider locale={locale}>
      <App />
    </ConfigProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootProvider />
  </React.StrictMode>,
)
