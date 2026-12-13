import React from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

interface Project {
    title: string;
    description: string;
    link?: string;
    button?: string;
    newTab?: boolean;
    tags?: string[];
}

const Projects: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t, localize } = useTranslation();
    const projectList: Project[] = [
        t.project6, t.projectSynapse, t.projectOffgrid, t.projectCandidatures,
        t.projectInfra, t.projectCockpit, t.project5, t.project3, t.project2,
    ];
    const otherWorks: string[] = t.otherWorks;
    // With an odd number of cards, the last one takes the whole row instead of leaving a hole
    const lastAlone = (index: number) => projectList.length % 2 === 1 && index === projectList.length - 1;

    const cardColors = darkMode
        ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]"
        : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]";
    const tagBorder = darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]";

    return (
        <section id="projects" className="mt-20">
            <h2 className="text-4xl font-bold text-center">{t.projectsHeader}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 mt-10">
                {projectList.map((project, index) => {
                    // Internal pages follow the current language, external sites stay as they are
                    const href = project.link?.startsWith("/") ? localize(project.link) : project.link;

                    return (
                        <div
                            key={index}
                            className={`p-6 flex flex-col ${href ? "transition-transform duration-300 hover:scale-105" : ""} ${lastAlone(index) ? "sm:col-span-2" : ""} ${cardColors} border-4 border${(index % 6) + 1}`}
                        >
                            <div className="flex-grow">
                                <h3 className="text-2xl md:text-3xl font-bold">{project.title}</h3>
                                <p className="text-lg mt-4">{project.description}</p>
                                {project.tags && (
                                    <ul className="flex flex-wrap gap-2 mt-4">
                                        {project.tags.map((tag) => (
                                            <li key={tag} className={`px-2 py-0.5 text-base border-2 ${tagBorder}`}>
                                                {tag}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            {project.button && href && (
                                <a
                                    href={href}
                                    target={project.newTab ? "_blank" : "_self"}
                                    rel={project.newTab ? "noopener noreferrer" : undefined}
                                    className={`mt-6 px-4 py-2 text-center bg-orange-500 font-hand ${darkMode
                                        ? "text-[#1e1e1e] border-[#F5F5F5]"
                                        : "text-[#F5F5F5] border-black"
                                        } border-4 border1 w-full rounded-md font-bold`}
                                >
                                    <span className="text-xl">{project.button}</span>
                                </a>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className={`mt-10 p-6 ${cardColors} border-4 border2`}>
                <h3 className="text-2xl font-bold">{t.otherWorksHeader}</h3>
                <ul className="list-disc list-inside space-y-2 text-lg mt-4">
                    {otherWorks.map((work, index) => (
                        <li key={index}>{work}</li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default Projects;
