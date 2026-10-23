import React, { useState, createContext, useContext, useEffect } from "react";

// The theme is stored in a cookie so the server can render the right colors
// on the first paint. Without a saved choice, the system preference is used.
export const THEME_COOKIE = "theme";
const ONE_YEAR = 60 * 60 * 24 * 365;

const DarkModeContext = createContext<{
    darkMode: boolean;
    toggleDarkMode: () => void;
} | null>(null);

export const useDarkMode = () => {
    const context = useContext(DarkModeContext);
    if (!context) {
        throw new Error("useDarkMode must be used within a DarkModeProvider");
    }
    return context;
};

/** Reads the saved theme from a Cookie header or document.cookie: true, false, or null if none. */
export function readThemeCookie(cookieHeader: string | undefined): boolean | null {
    const match = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${THEME_COOKIE}=(dark|light)`));
    return match ? match[1] === "dark" : null;
}

function saveTheme(dark: boolean) {
    document.cookie = `${THEME_COOKIE}=${dark ? "dark" : "light"}; path=/; max-age=${ONE_YEAR}; SameSite=Lax`;
}

const DarkModeProvider: React.FC<{ children: React.ReactNode; initialDarkMode?: boolean | null }> = ({ children, initialDarkMode }) => {
    // Must match what the server rendered, so read the same cookie on both sides
    const [savedOnLoad] = useState<boolean | null>(() =>
        typeof document !== "undefined" ? readThemeCookie(document.cookie) : initialDarkMode ?? null
    );
    const [darkMode, setDarkMode] = useState<boolean>(savedOnLoad ?? false);

    useEffect(() => {
        if (savedOnLoad !== null) return;
        // No cookie yet: carry over the old localStorage choice, else follow the system
        let legacy: string | null = null;
        try {
            legacy = localStorage.getItem("darkMode");
        } catch {
            // storage unavailable
        }
        if (legacy === "true" || legacy === "false") {
            const dark = legacy === "true";
            saveTheme(dark);
            setDarkMode(dark);
        } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
            setDarkMode(true);
        }
    }, [savedOnLoad]);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", darkMode);
        document.documentElement.style.colorScheme = darkMode ? "dark" : "light";
    }, [darkMode]);

    const toggleDarkMode = () => {
        const newMode = !darkMode;
        setDarkMode(newMode);
        saveTheme(newMode);
    };

    return (
        <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
            {children}
        </DarkModeContext.Provider>
    );
};

export default DarkModeProvider;
