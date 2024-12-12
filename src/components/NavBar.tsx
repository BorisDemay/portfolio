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
            <div className="font-bold text-xl">Boris Demay</div>

            {/* Mobile Menu Button */}
            <div className="block lg:hidden">
                <button
                    className="flex items-center px-3 py-2 border-4 border2"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <svg
                        className="fill-current h-5 w-5"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {menuOpen ? (
                            <path
                                d="M4 4 L16 16 M16 4 L4 16"
                                stroke={darkMode ? "#F5F5F5" : "#1e1e1e"}
                                strokeWidth="2"
                            />
                        ) : (
                            <path
                                d="M0 3h20v2H0zM0 9h20v2H0zM0 15h20v2H0z"
                                fill={darkMode ? "#F5F5F5" : "#1e1e1e"}
                            />
                        )}
                    </svg>
                </button>
            </div>

            {/* Navigation Links */}
            <div
                className={`lg:justify-end text-center lg:text-left w-full block flex-grow lg:flex lg:items-center lg:w-auto ${menuOpen ? "block" : "hidden"
                    } lg:block`}
            >
                <div className="flex flex-col lg:mr-12 lg:flex-row lg:space-x-8 text-xl">
                    <a
                        href="#about"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"
                            } font-medium mt-4 lg:mt-0`}
                    >
                        {t.about}
                    </a>
                    <a
                        href="#services"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"
                            } font-medium mt-4 lg:mt-0`}
                    >
                        {t.services}
                    </a>
                    <a
                        href="#projects"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"
                            } font-medium mt-4 lg:mt-0`}
                    >
                        {t.projects}
                    </a>
                    {/* <a
                        href="#contact"
                        className={`${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"
                            } font-medium mt-4 lg:mt-0`}
                    >
                        {t.contact}
                    </a> */}
                </div>
                <div className="flex flex-col space-y-2 lg:space-y-0 lg:flex-none lg:flex-row items-center">
                    <div className="flex flex-row justify-between space-x-10 lg:justify-normal lg:space-x-4 mt-4 lg:mt-0">
                        {/* Language Toggle Button */}
                        <button
                            onClick={toggleLanguage}
                            className={`px-4 py-2 border-4 ${darkMode
                                ? "border-[#F5F5F5] text-[#F5F5F5]"
                                : "border-[#1e1e1e] text-[#1e1e1e]"
                                } text-xl border2`}
                        >
                            {language === "en" ? "EN" : "FR"}
                        </button>

                        <button
                            onClick={toggleDarkMode}
                            className={`px-4 py-2 border-4 ${darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]"
                                } border2`}
                        >
                            {darkMode ? (
                                <SunLight className="w-6 h-6" />
                            ) : (
                                <HalfMoon className="w-6 h-6" />
                            )}
                        </button>
                    </div>

                    <a
                        href="/CVDemayBoris.pdf"
                        target={"_blank"}
                        rel={"noopener noreferrer"}
                        className={`px-4 py-2 lg:ml-4 bg-orange-500 ${darkMode
                            ? "text-[#1e1e1e] border-[#F5F5F5]"
                            : "text-[#F5F5F5] border-black"
                            } border-4 border1 transition-transform duration-300 hover:scale-105`}
                    >
                        <span className="text-xl font-bold">{t.downloadCV}</span>
                    </a>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
