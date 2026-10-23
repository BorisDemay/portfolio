import React from "react";
import { Mail, Linkedin, Github } from "iconoir-react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

const Footer: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t, localize } = useTranslation();

    const email = "demayboris+pro@gmail.com";

    // Same order as the sections on the home page
    const links = [
        { href: localize("/#services"), label: t.services },
        { href: localize("/#projects"), label: t.projects },
        { href: localize("/#experiences"), label: t.experiencesHeader },
        { href: localize("/#about"), label: t.about },
    ];

    return (
        <footer
            className={`p-6 mt-20 text-center ${darkMode ? "bg-[#2c2c2c] text-[#F5F5F5]" : "bg-[#d3c9c9] text-[#1e1e1e]"} border1 border-4 ${darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]"} text-xl flex flex-col items-center`}
        >
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mb-4 font-hand">
                {links.map((link) => (
                    <a key={link.href} href={link.href} className="font-medium">
                        {link.label}
                    </a>
                ))}
            </div>
            <div className="flex space-x-4 mb-4">
                <a href="https://github.com/BorisDemay" target="_blank" rel="noreferrer" aria-label={t.github || "Visit my GitHub profile"}>
                    <Github className="w-6 h-6 cursor-pointer" />
                </a>
                <a href={`mailto:${email}`} aria-label={t.email || "Send me an email"}>
                    <Mail className="w-6 h-6 cursor-pointer" />
                </a>
                <a href="https://www.linkedin.com/in/boris-demay-0b3969163/" target="_blank" rel="noreferrer" aria-label={t.linkedin || "Visit my LinkedIn profile"}>
                    <Linkedin className="w-6 h-6 cursor-pointer" />
                </a>
            </div>
            <p className="text-xl mb-4">{email}</p>

            <p className="text-sm">
                &copy; {new Date().getFullYear()} {t.name}. {t.rightsReserved}
            </p>
        </footer>
    );
};

export default Footer;
