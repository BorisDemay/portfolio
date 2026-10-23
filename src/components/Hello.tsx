import React, { useState } from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";
import { Linkedin, Mail, Copy, Check, Github } from "iconoir-react";
import profile from "./../assets/images/profile.webp";

const Hello: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);

    const email = "demayboris+pro@gmail.com";

    const handleCopyEmail = () => {
        navigator.clipboard.writeText(email).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <section className="mt-20 flex flex-col md:flex-row items-center md:justify-between">
            <div className="w-full md:w-1/2 text-center md:text-left">
                <h1>
                    <span className="block font-hand text-xl md:text-4xl font-bold">{t.intro}</span>
                    <span className="block font-hand text-4xl md:text-5xl font-bold text-orange-500 mt-2">{t.name}</span>
                    <span className="block font-hand text-xl md:text-3xl font-semibold mt-4">{t.title}</span>
                </h1>
                <p className="font-hand text-lg md:text-xl font-semibold text-orange-500 mt-2">{t.stack}</p>
                <p className="text-lg md:text-xl mt-4 max-w-lg mx-auto md:mx-0">{t.description}</p>
                <a
                    href={`mailto:${email}`}
                    className={`inline-block mt-6 px-6 py-3 md:px-4 md:py-2 bg-orange-500 font-hand ${darkMode ? "text-[#1e1e1e] border-[#F5F5F5]" : "text-[#F5F5F5] border-black"} border-4 border1 rounded transition-transform duration-300 hover:scale-105`}
                >
                    <span className="text-lg md:text-xl font-bold">{t.contactMe}</span>
                </a>
            </div>

            <div className="w-full md:w-1/3 mt-8 md:mt-0 text-center">
                <div className="flex justify-center">
                    <img
                        src={profile}
                        alt={t.profileAlt}
                        className={`w-48 h-48 sm:w-64 sm:h-64 md:w-[350px] md:h-[350px] border-4 object-cover object-top ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border2`}
                        width={350}
                        height={350}
                    />
                </div>

                <div className={`flex justify-center space-x-6 mt-6 border-4 border2 w-min mx-auto px-3 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"}`}>
                    <a href="https://github.com/BorisDemay" target="_blank" rel="noreferrer" aria-label={t.github || "Visit my GitHub profile"}>
                        <Github className="w-8 h-8 md:w-10 md:h-10 cursor-pointer" />
                    </a>
                    <a href="https://www.linkedin.com/in/boris-demay-0b3969163/" target="_blank" rel="noreferrer" aria-label={t.linkedin || "Visit my LinkedIn profile"}>
                        <Linkedin className="w-8 h-8 md:w-10 md:h-10 cursor-pointer" />
                    </a>
                    <a href={`mailto:${email}`} target="_blank" rel="noreferrer" aria-label={t.email || "Send me an email"}>
                        <Mail className="w-8 h-8 md:w-10 md:h-10 cursor-pointer" />
                    </a>
                </div>

                <div className={`flex items-center justify-center space-x-4 mt-2 border-4 border2 w-min mx-auto px-3 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"}`}>
                    <p className="text-lg md:text-xl">{email}</p>
                    <button
                        onClick={handleCopyEmail}
                        className="text-xl focus:outline-none"
                        aria-label={t.copyEmail || "Copy email address"}
                    >
                        {copied ? (
                            <Check className={`w-5 h-5 md:w-6 md:h-6 ${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"}`} />
                        ) : (
                            <Copy className={`w-5 h-5 md:w-6 md:h-6 ${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"}`} />
                        )}
                    </button>
                </div>
            </div>
        </section>
    );
};

export default Hello;
