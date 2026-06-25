import React, { useEffect } from "react";
import { Mail, Linkedin, Github } from "iconoir-react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

const Footer: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    const email = "demayboris+pro@gmail.com";

    useEffect(() => {
        // Add a small delay to make sure DOM is fully loaded
        const timer = setTimeout(() => {
            // Remove any existing script to prevent duplicates
            const existingScript = document.getElementById('wcb-script');
            if (existingScript) {
                document.body.removeChild(existingScript);
            }

            // Load Website Carbon Badge script with a unique ID
            const script = document.createElement('script');
            script.id = 'wcb-script';
            script.src = "https://unpkg.com/website-carbon-badges@1.1.3/b.min.js";
            script.defer = true;
            script.async = true;
            document.body.appendChild(script);
        }, 500);

        return () => {
            clearTimeout(timer);
            // Clean up script when component unmounts
            const script = document.getElementById('wcb-script');
            if (script) {
                document.body.removeChild(script);
            }
        };
    }, []);

    return (
        <footer
            className={`p-6 mt-20 text-center ${darkMode ? "bg-[#2c2c2c] text-[#F5F5F5]" : "bg-[#d3c9c9] text-[#1e1e1e]"} border1 border-4 ${darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]"} text-xl flex flex-col items-center`}
        >
            <div className="flex justify-center space-x-8 mb-4">
                <a href="/#about" className={` font-medium`}>
                    {t.about}
                </a>
                <a href="/#services" className={` font-medium`}>
                    {t.services}
                </a>
                <a href="/#projects" className={` font-medium`}>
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

            {/* Website Carbon Badge */}
            <div
                id="wcb"
                className={`carbonbadge mb-4${darkMode ? " carbonbadge-dark" : ""}`}
                data-wcb-refreshoverride="true"
            ></div>

            <p className="text-sm">
                &copy; {new Date().getFullYear()} {t.name}. {t.rightsReserved}
            </p>
        </footer>
    );
};

export default Footer;
