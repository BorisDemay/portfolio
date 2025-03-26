import React from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";
import SkillTimelineBar from "./SkillTimelineBar";

const About: React.FC = ({ }) => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    return (
        <section id="about" className={`mt-20 p-2 lg:p-10 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border2`}>
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-6">{t.aboutMeHeader}</h2>
                <p className="text-lg max-w-2xl mx-auto mb-10 font-default font-light">{t.aboutMeText}</p>
                <small className="text-xl">{t.ClickBar}</small>
            </div>

            <div className="flex justify-between items-center">
                <div className="w-full">
                    <div className="space-y-4">
                        <SkillTimelineBar skills={[
                            { skill: 'SQL', startYear: 2019.6, description: t.skills.SQL },
                            { skill: 'C#', startYear: 2019.1, endYear: 2020, description: t.skills.CSharp },
                            { skill: 'Python', startYear: 2019.4, endYear: 2020, description: t.skills.Python },
                            { skill: 'Php', startYear: 2019.3, description: t.skills.PHP },
                            { skill: 'Symfony', startYear: 2019.5, endYear: 2021, description: t.skills.Symfony },
                            { skill: 'Laravel', startYear: 2020.7, description: t.skills.Laravel },
                            { skill: 'React', startYear: 2021, description: t.skills.React },
                            { skill: 'Nextjs', startYear: 2022, description: t.skills.Nextjs },
                            { skill: 'Tailwind', startYear: 2021.3, description: t.skills.Tailwind },
                            { skill: 'Typescript', startYear: 2023, description: t.skills.TypeScript },
                            { skill: 'VueJs', startYear: 2024.5, description: t.skills.VueJs },
                        ]} />
                    </div>
                    <p className="text-center font-custom text-xl mt-2">{t.wip}</p>
                </div>
            </div>
        </section>
    );
};

export default About;