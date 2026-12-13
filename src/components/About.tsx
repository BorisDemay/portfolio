import React, { useState } from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";
import SkillTimelineBar from "./SkillTimelineBar";

const About: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();
    const [activeSecondary, setActiveSecondary] = useState<string | null>(null);

    // Technologies to be hired for, shown on the timeline
    const mainSkills = [
        { skill: "PHP", startYear: 2019.3, description: t.skills.PHP },
        { skill: "Laravel", startYear: 2020.7, description: t.skills.Laravel },
        { skill: "React", startYear: 2021, description: t.skills.React },
        { skill: "Tailwind CSS", startYear: 2021.3, description: t.skills.Tailwind },
        { skill: "TypeScript", startYear: 2023, description: t.skills.TypeScript },
        { skill: "Vue.js", startYear: 2024.5, description: t.skills.VueJs },
    ];

    // Supporting skills, shown as compact tags
    const secondarySkills = [
        { skill: t.serviceAI, description: t.skills.AI },
        { skill: "Node.js", description: t.skills.Nodejs },
        { skill: "Rust", description: t.skills.Rust },
        { skill: "SQL", description: t.skills.SQL },
        { skill: "Next.js", description: t.skills.Nextjs },
        { skill: "Symfony", description: t.skills.Symfony },
        { skill: "C#", description: t.skills.CSharp },
        { skill: "Python", description: t.skills.Python },
    ];
    const activeSecondaryDescription = secondarySkills.find((s) => s.skill === activeSecondary)?.description;

    const inkBorder = darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]";

    return (
        <section id="about" className={`mt-20 p-2 lg:p-10 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border2`}>
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-6">{t.aboutMeHeader}</h2>
                <p className="text-lg max-w-2xl mx-auto mb-10">{t.aboutMeText}</p>
                <small className="text-xl">{t.ClickBar}</small>
            </div>

            <h3 className="text-2xl font-semibold mt-8 px-4">{t.mainSkillsHeader}</h3>
            <SkillTimelineBar skills={mainSkills} />

            <h3 className="text-2xl font-semibold mt-6 px-4">{t.secondarySkillsHeader}</h3>
            <div className="flex flex-wrap gap-3 px-4 mt-4">
                {secondarySkills.map(({ skill }) => (
                    <button
                        key={skill}
                        type="button"
                        onClick={() => setActiveSecondary(activeSecondary === skill ? null : skill)}
                        aria-pressed={activeSecondary === skill}
                        className={`px-3 py-1 text-xl border-2 ${inkBorder} transition-transform duration-300 hover:scale-105 ${activeSecondary === skill ? "bg-orange-500" : ""}`}
                    >
                        {skill}
                    </button>
                ))}
            </div>
            {activeSecondaryDescription && (
                <p className="my-4 px-4 text-xl text-center sm:text-left">{activeSecondaryDescription}</p>
            )}
            <div className="pb-4" />
        </section>
    );
};

export default About;
