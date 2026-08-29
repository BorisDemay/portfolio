import React, { useState } from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";
import { SunLight, HalfMoon } from "iconoir-react";

const NavBar: React.FC = () => {
    const { darkMode, toggleDarkMode } = useDarkMode();
    const { language, setLanguage, t } = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);

    const toggleLanguage = () => {
        const newLanguage = language === "en" ? "fr" : "en";
        setLanguage(newLanguage);
    };

    return (
        <nav
            className={`flex flex-wrap items-center justify-between p-4 ${darkMode
                ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]"
                : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"
                } border-4 border1`}
        >
            <a href="/" className="font-bold text-xl hover:opacity-80 transition-opacity">
                {t.name}
            </a>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
                <button
                    className="flex items-center px-3 py-2 border-4 border2"
                    aria-label={t.menu || "Menu"}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <svg className={`fill-current h-5 w-5 ${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"}`} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <title>{t.menu || "Menu"}</title>
                        <path d="M0 3h20v2H0V3zm0 6h20v2H0V9zm0 6h20v2H0v-2z" />
                    </svg>
                </button>
            </div>

            {/* Desktop/Tablet Navigation */}
            <div className="hidden md:flex md:items-center md:space-x-4">
                <a href="/#about" className="font-medium">{t.about}</a>
                <a href="/#services" className="font-medium">{t.services}</a>
                <a href="/#projects" className="font-medium">{t.projects}</a>
            </div>

            {/* Desktop/Tablet Buttons */}
            <div className="hidden md:flex md:items-center md:space-x-3">
                <button
                    onClick={toggleLanguage}
                    className={`px-3 py-1 text-lg font-medium hover:opacity-80 transition-opacity ${darkMode
                        ? "text-[#F5F5F5]"
                        : "text-[#1e1e1e]"
                        }`}
                >
                    {language === "en" ? "EN" : "FR"}
                </button>
                <button
                    onClick={toggleDarkMode}
                    className={`px-3 py-1 hover:opacity-80 transition-opacity ${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"
                        }`}
                >
                    {darkMode ? (
                        <SunLight className="w-5 h-5" />
                    ) : (
                        <HalfMoon className="w-5 h-5" />
                    )}
                </button>
                <a
                    href={language === "fr" ? "/CV_Boris_Demay_FR.pdf" : "/CV_Boris_Demay_EN.pdf"}
                    target={"_blank"}
                    rel={"noopener noreferrer"}
                    className={`px-4 py-1 bg-orange-500 ${darkMode
                        ? "text-[#1e1e1e] border-[#F5F5F5]"
                        : "text-[#F5F5F5] border-black"
                        } border-4 border1 transition-transform duration-300 hover:scale-105`}
                >
                    <span className="text-lg font-bold">{t.downloadCV}</span>
                </a>
            </div>

            {/* Mobile Navigation Menu */}
            <div
                className={`md:hidden w-full block flex-grow ${menuOpen ? "block" : "hidden"}`}
            >
                <div className="flex flex-col text-xl pt-2">
                    <a
                        href="/#about"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"} font-medium mt-4 text-center`}
                    >
                        {t.about}
                    </a>
                    <a
                        href="/#services"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"} font-medium mt-4 text-center`}
                    >
                        {t.services}
                    </a>
                    <a
                        href="/#projects"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"} font-medium mt-4 text-center`}
                    >
                        {t.projects}
                    </a>
                </div>
                <div className="flex flex-col space-y-2 items-center pt-4">
                    <div className="flex flex-row justify-between space-x-10">
                        {/* Language Toggle Button */}
                        <button
                            onClick={toggleLanguage}
                            className={`px-4 py-2 text-xl font-medium hover:opacity-80 transition-opacity ${darkMode
                                ? "text-[#F5F5F5]"
                                : "text-[#1e1e1e]"
                                }`}
                        >
                            {language === "en" ? "EN" : "FR"}
                        </button>

                        <button
                            onClick={toggleDarkMode}
                            className={`px-4 py-2 hover:opacity-80 transition-opacity ${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"
                                }`}
                        >
                            {darkMode ? (
                                <SunLight className="w-6 h-6" />
                            ) : (
                                <HalfMoon className="w-6 h-6" />
                            )}
                        </button>
                    </div>

                    <a
                        href={language === "fr" ? "/CV_Boris_Demay_FR.pdf" : "/CV_Boris_Demay_EN.pdf"}
                        target={"_blank"}
                        rel={"noopener noreferrer"}
                        className={`px-4 py-2 bg-orange-500 ${darkMode
                            ? "text-[#1e1e1e] border-[#F5F5F5]"
                            : "text-[#F5F5F5] border-black"
                            } border-4 border1 transition-transform duration-300 hover:scale-105 mt-2`}
                    >
                        <span className="text-xl font-bold">{t.downloadCV}</span>
                    </a>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
