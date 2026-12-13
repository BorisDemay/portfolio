import React, { useState } from "react";
import { useDarkMode } from "../../Provider/DarkModeProvider";
import { useTranslation } from "../../Provider/TranslationProvider";
import GoBackButton from "../GoBackButton";
import ImageLightbox from "../ImageLightbox";

interface Item {
    label?: string;
    text: string;
}

interface Section {
    header: string;
    text?: string;
    items?: Item[];
}

export interface ProjectPageContent {
    title: string;
    subtitle: string;
    intro: string[];
    sections: Section[];
    links?: { href: string; label: string }[];
    /** Screenshot, one file per theme; the full-size files open in a zoomable viewer */
    image?: {
        light: string;
        dark: string;
        lightFull: string;
        darkFull: string;
        width: number;
        height: number;
        alt: string;
        caption?: string;
    };
}

/** Detail page of a project, entirely described by `projectPages.<id>` in the translations */
const ProjectPage: React.FC<{ id: string }> = ({ id }) => {
    const { darkMode } = useDarkMode();
    const { t, language } = useTranslation();
    const page: ProjectPageContent = t.projectPages[id];
    const colon = language === "fr" ? " : " : ": ";
    const [viewerOpen, setViewerOpen] = useState(false);

    const sectionClass = `p-5 sm:p-10 break-words ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border1`;
    const buttonClass = `inline-block bg-orange-500 font-hand ${darkMode ? "text-[#1e1e1e] border-[#F5F5F5]" : "text-[#F5F5F5] border-black"} border-4 border1 px-4 py-2 rounded-md font-bold transition-transform duration-300 hover:scale-105`;

    return (
        <div className="mt-10">
            <GoBackButton />
            <section className={sectionClass}>
                <header className="mb-8 text-center">
                    <h1 className="text-4xl font-bold">{page.title}</h1>
                    <p className="text-xl mt-2">{page.subtitle}</p>
                    {page.intro.map((paragraph, index) => (
                        <p key={index} className="text-lg mt-4">{paragraph}</p>
                    ))}
                </header>

                {page.image && (
                    <figure className="mb-8">
                        <button
                            type="button"
                            onClick={() => setViewerOpen(true)}
                            aria-label={t.lightboxOpen}
                            className="block w-full cursor-zoom-in transition-transform duration-300 hover:scale-[1.01]"
                        >
                            <img
                                src={darkMode ? page.image.dark : page.image.light}
                                alt={page.image.alt}
                                width={page.image.width}
                                height={page.image.height}
                                className={`w-full h-auto border-4 rounded-md ${darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]"}`}
                            />
                        </button>
                        {page.image.caption && (
                            <figcaption className="text-base mt-2 text-center opacity-80">{page.image.caption}</figcaption>
                        )}
                    </figure>
                )}
                {page.image && viewerOpen && (
                    <ImageLightbox
                        src={darkMode ? page.image.darkFull : page.image.lightFull}
                        alt={page.image.alt}
                        onClose={() => setViewerOpen(false)}
                    />
                )}

                {page.sections.map((section) => (
                    <React.Fragment key={section.header}>
                        <h2 className="text-2xl font-semibold mt-8">{section.header}</h2>
                        {section.text && <p className="text-xl mt-2">{section.text}</p>}
                        {section.items && (
                            <ul className="list-disc list-inside space-y-1 text-xl mt-2 sm:ml-6">
                                {section.items.map((item, index) => (
                                    <li key={index}>
                                        {item.label && <span className="font-semibold">{item.label}{colon}</span>}
                                        {item.text}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </React.Fragment>
                ))}

                {page.links && (
                    <div className="mt-10 flex flex-wrap gap-4">
                        {page.links.map((link) => (
                            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                                <span className="text-xl">{link.label}</span>
                            </a>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default ProjectPage;
