import React from "react";
import { useDarkMode } from "../../Provider/DarkModeProvider";
import { useTranslation } from "../../Provider/TranslationProvider";
import GoBackButton from "../GoBackButton";

const LaravelVueAuth: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    return (
        <div className="mt-10">
            <GoBackButton />
            <section className={`p-10 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border1`}>
                <header className="mb-8 text-center">
                    <h1 className="text-4xl font-bold">{t.laravelVueAuthTitle}</h1>
                    <p className="text-xl mt-2">
                        {t.laravelVueAuthIntro}
                    </p>
                </header>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.laravelVueAuthTechStackHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.laravelVueAuthTechStackText}
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-xl mt-2 ml-6">
                        {t.laravelVueAuthTechList.map((item: string, index: number) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.laravelVueAuthFeaturesHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.laravelVueAuthFeaturesText}
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-xl mt-2 ml-6">
                        {t.laravelVueAuthFeaturesList.map((item: string, index: number) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.laravelVueAuthSecurityHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.laravelVueAuthSecurityText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.laravelVueAuthArchitectureHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.laravelVueAuthArchitectureText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.laravelVueAuthPaymentHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.laravelVueAuthPaymentText}
                    </p>
                </section>

                <section className="mt-8">
                    <button className={`bg-orange-500 ${darkMode ? "text-[#1e1e1e] border-[#F5F5F5]" : "text-[#F5F5F5] border-black"} border-4 border1 p-2 rounded-md flex items-center transition-transform duration-300 hover:scale-105`}>
                        <a href={t.laravelVueAuthLink} target="_blank" className="text-xl">
                            {t.seeLaravelVueAuth}
                        </a>
                    </button>
                </section>
            </section>
        </div >
    );
};

export default LaravelVueAuth;