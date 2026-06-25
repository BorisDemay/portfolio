import React from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

const Service: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    const services = [
        { title: t.service1, text: t.service1Text },
        { title: t.service2, text: t.service2Text },
        { title: t.service3, text: t.service3Text },
    ];

    return (
        <section id="services" className="mt-20">
            <h2 className="text-4xl font-bold text-center">{t.servicesHeader}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-10">
                {services.map((service, index) => (
                    <div key={index} className={`p-6 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border${index + 1}`}>
                        <h3 className="text-3xl">{service.title}</h3>
                        <p className="text-lg mt-4 font-default font-light">{service.text}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Service;
