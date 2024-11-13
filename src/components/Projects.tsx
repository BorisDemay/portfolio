import React from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

interface Project {
    title: string;
    description: string;
    link: string;
    button: string | null;
}

const Projects: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();
    const projectList: Project[] = [t.project1, t.project2, t.project3];

    return (
        <section id="projects" className="mt-20">
            <h2 className="text-4xl font-bold text-center">{t.projectsHeader}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-10">
                {projectList.map((project, index) => (
                    <div
                        key={index}
                        className={`p-6 flex flex-col transition-transform duration-300 hover:scale-105 ${darkMode
                            ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]"
                            : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"
                            } border-4 border${index + 1}`}
                    >
                        <div className="flex-grow">
                            <h3 className="text-2xl font-bold">{project.title}</h3>
                            <p className="text-lg mt-4 font-default">{project.description}</p>
                        </div>
                        {project.button && (
                            <a
                                href={project.link}
                                className={`mt-6 px-4 py-2 text-center bg-orange-500 ${darkMode
                                    ? "text-[#1e1e1e] border-[#F5F5F5]"
                                    : "text-[#F5F5F5] border-black"
                                    } border-4 border1 w-full rounded-md font-bold text-lg transition-all duration-300 hover:bg-orange-600`}
                            >
                                {project.button}
                            </a>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Projects;
