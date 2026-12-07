import { createContext, useContext, useEffect, useMemo, useState } from "react";
import en from "../locales/en.json";
import te from "../locales/te.json";

const translations = { en, te };
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const stored = localStorage.getItem("jalaraksha_language");
    return stored === "te" ? "te" : "en";
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const changeLanguage = (nextLanguage) => {
    const selected = nextLanguage === "te" ? "te" : "en";
    localStorage.setItem("jalaraksha_language", selected);
    setLanguage(selected);
  };

  const value = useMemo(() => ({
    language,
    setLanguage: changeLanguage,
    t: (key) => translations[language][key] || translations.en[key] || key,
  }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
