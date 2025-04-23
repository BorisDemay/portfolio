import React, { useEffect } from "react";
import { Mail, Linkedin, Github } from "iconoir-react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

const Footer: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    const email = "demayboris+pro@gmail.com";

    // Effect to load the Carbon Badge script
    useEffect(() => {
        const scriptId = 'website-carbon-badge-script';
        if (document.getElementById(scriptId)) {
            return;
        }

        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://unpkg.com/website-carbon-badges@1.1.3/b.min.js';
        script.defer = true;
        document.body.appendChild(script);

        // Cleanup function to remove script when component unmounts
        return () => {
            const existingScript = document.getElementById(scriptId);
            if (existingScript) {
                document.body.removeChild(existingScript);
            }
        };
    }, []);

    return (
        <footer
            className={`p-6 mt-20 text-center ${darkMode ? "bg-[#2c2c2c] text-[#F5F5F5]" : "bg-[#d3c9c9] text-[#1e1e1e]"} border1 border-4 ${darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]"} text-xl flex flex-col items-center`}
        >
            <div className="flex justify-center space-x-8 mb-4">
                <a href="#about" className={` font-medium`}>
                    {t.about}
                </a>
                <a href="#services" className={` font-medium`}>
                    {t.services}
                </a>
                <a href="#projects" className={` font-medium`}>
                    {t.projects}
                </a>
                {/* <a href="#contact" className={` font-medium`}>
                    {t.contact}
                </a> */}
            </div>
            <div className="flex space-x-4 mb-4">
                <a href="https://github.com/BorisDemay" target="_blank" rel="noreferrer" aria-label={t.github || "Visit my GitHub profile"}>
                    <Github className="w-6 h-6 cursor-pointer" />
                </a>
                <a href={`mailto:${email}`} target="_blank" rel="noreferrer" aria-label={t.email || "Send me an email"}>
                    <Mail className="w-6 h-6 cursor-pointer" />
                </a>
                <a href="https://www.linkedin.com/in/boris-demay-0b3969163/" target="_blank" rel="noreferrer" aria-label={t.linkedin || "Visit my LinkedIn profile"}>
                    <Linkedin className={`w-6 h-6 cursor-pointer`} />
                </a>
            </div>
            <p className="text-xl mb-4">{email}</p>

            {/* Carbon Badge Div - Always include 'carbonbadge' + dynamic theme class */}
            <div id="wcb" className={`carbonbadge mb-4 ${darkMode ? 'wcb-d' : ''}`}></div>

            <p className="text-sm">
                &copy; {new Date().getFullYear()} {t.name}. {t.rightsReserved}
            </p>
        </footer>
    );
};

export default Footer;
