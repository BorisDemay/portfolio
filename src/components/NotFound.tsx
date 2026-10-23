import React from "react";
import { Link } from "react-router-dom";
import { Home, NavArrowRight } from "iconoir-react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

const NotFound: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t, localize } = useTranslation();

    const cardClass = `p-8 md:p-12 text-center border-4 border3 ${darkMode
        ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]"
        : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"
        }`;

    const buttonClass = `inline-flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 ${darkMode
        ? "text-[#1e1e1e] border-[#F5F5F5]"
        : "text-[#F5F5F5] border-black"
        } border-4 border1 rounded-md font-bold font-hand transition-transform duration-300 hover:scale-105`;

    return (
        <section className="mt-16 md:mt-24 flex flex-col items-center">
            <div className={`${cardClass} max-w-2xl w-full`}>
                <p className="text-7xl md:text-9xl font-bold text-orange-500 leading-none">
                    {t.notFoundCode}
                </p>
                <h1 className="text-3xl md:text-4xl font-bold mt-6">{t.notFoundHeading}</h1>
                <p className="text-xl mt-4 max-w-md mx-auto leading-relaxed">
                    {t.notFoundText}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
                    <Link to={localize("/")} className={buttonClass}>
                        <Home className="w-5 h-5" />
                        {t.notFoundHome}
                    </Link>
                    <a href={localize("/#projects")} className={buttonClass}>
                        {t.notFoundProjects}
                        <NavArrowRight className="w-5 h-5" />
                    </a>
                </div>
            </div>

            <p className="text-lg mt-8 opacity-70 max-w-lg text-center leading-relaxed">
                {t.notFoundHint}
            </p>
        </section>
    );
};

export default NotFound;
