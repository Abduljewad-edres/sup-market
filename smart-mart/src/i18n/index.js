import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import am from './am.json'
import or from './or.json'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, am: { translation: am }, or: { translation: or } },
  lng: localStorage.getItem('sm-lang') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
})

export default i18n
