import React from "react";
import { useDarkMode } from "../../Provider/DarkModeProvider";
import { useTranslation } from "../../Provider/TranslationProvider";
import GoBackButton from "../GoBackButton";

const VoucherApp: React.FC = ({ }) => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    return (
        <div className="mt-10">
            <GoBackButton />
            <section className={`p-10 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border1`}>
                <header className="mb-8 text-center">
                    <h1 className="text-4xl font-bold">{t.voucherAppTitle}</h1>
                    <p className="text-xl mt-2">
                        {t.voucherAppIntro}
                    </p>
                </header>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppBackgroundHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppBackgroundText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppCreateHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppCreateText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppUsageHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppUsageText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppDiscountHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppDiscountText}
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-xl mt-2 ml-6">
                        {t.voucherAppDiscountList.map((item: string, index: number) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>
                    <p className="text-xl mt-2">
                        {t.voucherAppDiscountNote}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppErrorHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppErrorText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppIntegrationHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppIntegrationText}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-xl font-semibold">{t.voucherAppFlexibilityHeader}</h2>
                    <p className="text-xl mt-2">
                        {t.voucherAppFlexibilityText}
                    </p>
                </section>
            </section>
        </div>
    );
};

export default VoucherApp;
