import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";
import { ArrowLeft } from "iconoir-react";

const GoBackButton = () => {
    const { darkMode } = useDarkMode();
    const { t, localize } = useTranslation();

    return (
        <a
            href={localize("/#projects")}
            className={`mb-10 inline-flex items-center gap-1 bg-orange-500 font-hand ${darkMode ? "text-[#1e1e1e] border-[#F5F5F5]" : "text-[#F5F5F5] border-black"} border-4 border1 p-2 rounded-md transition-transform duration-300 hover:scale-105`}
        >
            <ArrowLeft className="w-4 h-4" />
            {t.goBack}
        </a>
    );
};
export default GoBackButton;
