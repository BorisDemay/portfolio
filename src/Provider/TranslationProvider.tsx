import React, { createContext, useContext, useState, ReactNode } from "react";
import translationsData from "../assets/translations.json";
import { useDarkMode } from "./DarkModeProvider";

type Language = "en" | "fr";

interface TranslationContextProps {
    t: { [key: string]: any };
    language: Language;
    setLanguage: (language: Language) => void;
}

const TranslationContext = createContext<TranslationContextProps | undefined>(undefined);

export const TranslationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { darkMode } = useDarkMode();

    const getInitialLanguage = (): Language => {
        if (typeof window !== "undefined") {
            return (localStorage.getItem("language") as Language) || "fr";
        }
        return "fr";
    };

    const [language] = useState<Language>(getInitialLanguage);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [currentLanguage, setCurrentLanguage] = useState(language);
    const t = translationsData[currentLanguage];

    const changeLanguage = (newLanguage: Language) => {
        setIsTransitioning(true);
        setTimeout(() => {
            setCurrentLanguage(newLanguage);
            setIsTransitioning(false);
            if (typeof window !== "undefined") {
                localStorage.setItem("language", newLanguage);
            }
        }, 200);
    };

    return (
        <TranslationContext.Provider value={{ t, language: currentLanguage, setLanguage: changeLanguage }}>
            <div className={`${darkMode ? "bg-[#1e1e1e] text-[#F5F5F5]" : "bg-[#F5F5F5] text-[#1e1e1e]"}`}>
                <div
                    className={`transition-opacity duration-200 ${isTransitioning ? "opacity-0" : "opacity-100"}`}
                >
                    {children}
                </div>
            </div>
        </TranslationContext.Provider>
    );
};

export const useTranslation = () => {
    const context = useContext(TranslationContext);
    if (!context) {
        throw new Error("useTranslation must be used within a TranslationProvider");
    }
    return context;
};
