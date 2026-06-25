import React from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

interface Experience {
    role: string;
    company?: string;
    period: string;
    description?: string;
}

const borderClasses = ["border1", "border2", "border3"];

const Experiences: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();
    const experiences: Experience[] = t.experiences;

    return (
        <section id="experiences" className="mt-20">
            <h2 className="text-4xl font-bold text-center mb-10">{t.experiencesHeader}</h2>
            <div className="space-y-6">
                {experiences.map((experience, index) => (
                    <article
                        key={index}
                        className={`p-6 border-4 ${borderClasses[index % borderClasses.length]} ${darkMode
                            ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]"
                            : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"
                            }`}
                    >
                        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-2">
                            <div>
                                <h3 className="text-2xl font-bold">{experience.role}</h3>
                                {experience.company && (
                                    <p className="text-xl mt-1 text-orange-500 font-semibold">{experience.company}</p>
                                )}
                            </div>
                            <p className="text-lg md:text-xl font-light whitespace-nowrap">{experience.period}</p>
                        </div>
                        {experience.description && (
                            <p className="text-lg mt-4 font-light leading-relaxed">{experience.description}</p>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
};

export default Experiences;
