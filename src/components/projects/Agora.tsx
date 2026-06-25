import React from "react";
import { useDarkMode } from "../../Provider/DarkModeProvider";
import { useTranslation } from "../../Provider/TranslationProvider";
import GoBackButton from "../GoBackButton";

interface TableRow {
    col1: string;
    col2: string;
    col3?: string;
}

const Agora: React.FC = () => {
    const { darkMode } = useDarkMode();
    const { t } = useTranslation();

    const sectionClass = `p-10 ${darkMode ? "!bg-[#2c2c2c] text-[#F5F5F5] border-[#F5F5F5]" : "!bg-[#d3c9c9] text-[#1e1e1e] border-[#1e1e1e]"} border-4 border1`;
    const h2Class = "text-2xl font-semibold mt-8 first:mt-0";
    const h3Class = "text-xl font-semibold mt-6";
    const pClass = "text-xl mt-2";
    const ulClass = "list-disc list-inside space-y-1 text-xl mt-2 ml-6";

    const renderList = (items: string[]) => (
        <ul className={ulClass}>
            {items.map((item, index) => (
                <li key={index}>{item}</li>
            ))}
        </ul>
    );

    const renderTable = (headers: string[], rows: TableRow[]) => (
        <div className="overflow-x-auto mt-4">
            <table className="w-full text-lg border-collapse">
                <thead>
                    <tr className={darkMode ? "border-b border-[#F5F5F5]" : "border-b border-[#1e1e1e]"}>
                        {headers.map((header, index) => (
                            <th key={index} className="text-left py-2 pr-4 font-semibold">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr
                            key={index}
                            className={darkMode ? "border-b border-[#F5F5F5]/30" : "border-b border-[#1e1e1e]/30"}
                        >
                            <td className="py-2 pr-4 align-top">{row.col1}</td>
                            <td className="py-2 pr-4 align-top">{row.col2}</td>
                            {headers.length > 2 && (
                                <td className="py-2 align-top">{row.col3 ?? ""}</td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="mt-10">
            <GoBackButton />
            <section className={sectionClass}>
                <header className="mb-8 text-center">
                    <h1 className="text-4xl font-bold">{t.agoraTitle}</h1>
                    <p className="text-xl mt-2">{t.agoraSubtitle}</p>
                    <p className="text-lg mt-4 font-light">{t.agoraIntro}</p>
                </header>

                <h2 className={h2Class}>{t.agoraContextHeader}</h2>
                <p className={pClass}>{t.agoraContextText}</p>
                {renderList(t.agoraContextNeeds)}

                <h2 className={h2Class}>{t.agoraOverviewHeader}</h2>
                <p className={pClass}>{t.agoraOverviewText}</p>
                {renderTable(t.agoraSpacesTableHeaders, t.agoraSpacesTableRows)}

                <h2 className={h2Class}>{t.agoraConsultationHeader}</h2>

                <h3 className={h3Class}>{t.agoraReferentialHeader}</h3>
                <p className={pClass}>{t.agoraReferentialText}</p>
                {renderList(t.agoraReferentialList)}

                <h3 className={h3Class}>{t.agoraSearchHeader}</h3>
                <p className={pClass}>{t.agoraSearchText}</p>
                {renderList(t.agoraSearchList)}

                <h3 className={h3Class}>{t.agoraCartHeader}</h3>
                {renderList(t.agoraCartList)}

                <h3 className={h3Class}>{t.agoraPilotsHeader}</h3>
                <p className={pClass}>{t.agoraPilotsText}</p>

                <h3 className={h3Class}>{t.agoraTechnicalAgreementsHeader}</h3>
                <p className={pClass}>{t.agoraTechnicalAgreementsText}</p>

                <h2 className={h2Class}>{t.agoraWorkflowHeader}</h2>
                <p className={pClass}>{t.agoraWorkflowIntro}</p>

                <h3 className={h3Class}>{t.agoraSheet1Header}</h3>
                <p className={pClass}>{t.agoraSheet1Text}</p>

                <h3 className={h3Class}>{t.agoraSheet2Header}</h3>
                <p className={pClass}>{t.agoraSheet2Text}</p>

                <h3 className={h3Class}>{t.agoraSheet3Header}</h3>
                <p className={pClass}>{t.agoraSheet3Text}</p>

                <h3 className={h3Class}>{t.agoraLifecycleHeader}</h3>
                <p className={pClass}>{t.agoraLifecycleText}</p>

                <h3 className={h3Class}>{t.agoraReviewHeader}</h3>
                <p className={pClass}>{t.agoraReviewText}</p>

                <h2 className={h2Class}>{t.agoraAdminHeader}</h2>
                <p className={pClass}>{t.agoraAdminIntro}</p>

                <h3 className={h3Class}>{t.agoraAdminReferentialHeader}</h3>
                {renderList(t.agoraAdminReferentialList)}

                <h3 className={h3Class}>{t.agoraImportsHeader}</h3>
                {renderTable(t.agoraImportsTableHeaders, t.agoraImportsTableRows)}
                <p className={pClass}>{t.agoraImportsNote}</p>

                <h3 className={h3Class}>{t.agoraNotificationsHeader}</h3>
                {renderList(t.agoraNotificationsList)}

                <h3 className={h3Class}>{t.agoraHistoryHeader}</h3>
                {renderList(t.agoraHistoryList)}

                <h2 className={h2Class}>{t.agoraSchedulerHeader}</h2>
                <p className={pClass}>{t.agoraSchedulerText}</p>

                <h2 className={h2Class}>{t.agoraTechStackHeader}</h2>

                <h3 className={h3Class}>{t.agoraBackendHeader}</h3>
                {renderList(t.agoraBackendList)}

                <h3 className={h3Class}>{t.agoraFrontendHeader}</h3>
                {renderList(t.agoraFrontendList)}

                <h3 className={h3Class}>{t.agoraQualityHeader}</h3>
                {renderList(t.agoraQualityList)}

                <h3 className={h3Class}>{t.agoraInfraHeader}</h3>
                {renderList(t.agoraInfraList)}

                <h2 className={h2Class}>{t.agoraArchitectureHeader}</h2>
                <p className={pClass}>{t.agoraArchitectureText}</p>
                {renderList(t.agoraArchitectureList)}

                <h2 className={h2Class}>{t.agoraIntegrationsHeader}</h2>
                {renderTable(t.agoraIntegrationsTableHeaders, t.agoraIntegrationsTableRows)}

                <h2 className={h2Class}>{t.agoraRoleHeader}</h2>
                <p className={pClass}>{t.agoraRoleText}</p>
            </section>
        </div>
    );
};

export default Agora;
