import React, { createContext, useContext, useState, ReactNode } from "react";
import translationsData from "../assets/translations.json";
import { Language, getLanguageFromPath, localizePath } from "../i18n";

interface TranslationContextProps {
    t: { [key: string]: any };
    language: Language;
    /** Current pathname, kept in sync with the router by PageMetaManager */
    path: string;
    setPath: (path: string) => void;
    /** Same page in the current language, e.g. localize("/#projects") -> "/en#projects" */
    localize: (path: string) => string;
}

const TranslationContext = createContext<TranslationContextProps | undefined>(undefined);

export const TranslationProvider: React.FC<{ children: ReactNode; initialPath?: string }> = ({ children, initialPath }) => {
    const [path, setPath] = useState<string>(
        () => initialPath ?? (typeof window !== "undefined" ? window.location.pathname : "/")
    );
    const language = getLanguageFromPath(path);
    const t = translationsData[language];

    return (
        <TranslationContext.Provider
            value={{ t, language, path, setPath, localize: (target) => localizePath(target, language) }}
        >
            {children}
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
