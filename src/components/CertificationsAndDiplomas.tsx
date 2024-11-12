import React from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

const CertificationsAndDiplomas: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    const certifications = t.certifications;
    const diplomas = t.diplomas;

    return (
        <section id="certifications-diplomas" className="mt-20">
            <h2 className="text-4xl font-bold text-center mb-10">{t.certificationsDiplomasHeader}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Certifications Section */}
                <div className={`p-6 border1 border-4 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"}`}>
                    <h3 className="text-xl font-bold mb-4">{t.certificationsHeader}</h3>
                    <ul className="list-disc list-inside">
                        {certifications.map((certification: { name: string; link: string }, index: number) => (
                            <li key={index} className="text-xl">
                                <a
                                    href={certification.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`underline ${darkMode ? "text-orange-400" : "text-blue-500"}`}
                                >
                                    {certification.name}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Diplomas Section */}
                <div className={`p-6 border2 border-4 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"}`}>
                    <h3 className="text-xl font-bold mb-4">{t.diplomasHeader}</h3>
                    <ul className="list-disc list-inside">
                        {diplomas.map((diploma: string, index: number) => (
                            <li key={index} className="text-xl">{diploma}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
};

export default CertificationsAndDiplomas;
