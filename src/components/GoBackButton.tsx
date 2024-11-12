import { useDarkMode } from "../Provider/DarkModeProvider";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../Provider/TranslationProvider";
import { ArrowLeft } from "iconoir-react";

const GoBackButton = () => {
    const navigate = useNavigate();
    const goBack = () => {
        navigate(-1);
    }
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    return (

        <button className={`mb-10 bg-orange-500 ${darkMode ? "text-[#1e1e1e] border-[#F5F5F5]" : "text-[#F5F5F5] border-black"} border-4 border1 p-2 rounded-md flex items-center transition-transform duration-300 hover:scale-105`} onClick={() => goBack()}>
            <ArrowLeft className="w-4 h-4" />
            {t.goBack}
        </button>
    );
}
export default GoBackButton;