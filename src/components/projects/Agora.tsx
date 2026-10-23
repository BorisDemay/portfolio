import React from "react";
import { useDarkMode } from "../../Provider/DarkModeProvider";
import { useTranslation } from "../../Provider/TranslationProvider";
import GoBackButton from "../GoBackButton";

interface LabeledItem {
    label: string;
    text: string;
}

const Agora: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t, language } = useTranslation();
    const colon = language === "fr" ? " : " : ": ";

    const sectionClass = `p-10 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border1`;
    const h2Class = "text-2xl font-semibold mt-8 first:mt-0";
    const pClass = "text-xl mt-2";
    const ulClass = "list-disc list-inside space-y-1 text-xl mt-2 ml-6";

    const renderList = (items: string[]) => (
        <ul className={ulClass}>
            {items.map((item, index) => (
                <li key={index}>{item}</li>
            ))}
        </ul>
    );

    const renderLabeledList = (items: LabeledItem[]) => (
        <ul className={ulClass}>
            {items.map((item, index) => (
                <li key={index}>
                    <span className="font-semibold">{item.label}</span>{colon}{item.text}
                </li>
            ))}
        </ul>
    );

    return (
        <div className="mt-10">
            <GoBackButton />
            <section className={sectionClass}>
                <header className="mb-8 text-center">
                    <h1 className="text-4xl font-bold">{t.agoraTitle}</h1>
                    <p className="text-xl mt-2">{t.agoraSubtitle}</p>
                    {t.agoraIntro.map((paragraph: string, index: number) => (
                        <p key={index} className="text-lg mt-4">{paragraph}</p>
                    ))}
                </header>

                <h2 className={h2Class}>{t.agoraRoleHeader}</h2>
                <p className={`${pClass} font-semibold`}>{t.agoraRoleTitle}</p>
                <p className={pClass}>{t.agoraRoleText}</p>
                <p className={pClass}>{t.agoraRoleListIntro}</p>
                {renderList(t.agoraRoleList)}

                <h2 className={h2Class}>{t.agoraFeaturesHeader}</h2>
                {renderLabeledList(t.agoraFeaturesList)}

                <h2 className={h2Class}>{t.agoraChallengesHeader}</h2>
                {renderLabeledList(t.agoraChallengesList)}

                <h2 className={h2Class}>{t.agoraTechStackHeader}</h2>
                {renderLabeledList(t.agoraTechStackList)}
            </section>
        </div>
    );
};

export default Agora;
