import React, { useState } from "react";
import { useDarkMode } from "../Provider/DarkModeProvider";
import { useTranslation } from "../Provider/TranslationProvider";

interface SkillTimelineChartProps {
  skills: { skill: string; startYear: number; endYear?: number; description: string }[];
}

const SkillTimelineChart: React.FC<SkillTimelineChartProps> = ({ skills }) => {
  const { darkMode } = useDarkMode();
  const { language } = useTranslation();
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  const timelineStart = 2018;
  const timelineEnd = new Date().getFullYear();
  const totalYears = timelineEnd - timelineStart + 1;

  const toggleSkillDetail = (skill: string) => {
    setActiveSkill(activeSkill === skill ? null : skill);
  };

  return (
    <div className="p-4 w-full">
      {/* Timeline */}
      <div className={`flex justify-between mb-4 text-sm mx-auto border-b-2 ${darkMode ? "border-[#F5F5F5]" : "border-[#1e1e1e]"}`}>
        {Array.from({ length: totalYears }).map((_, index) => {
          const year = timelineStart + index;
          const label = year === timelineEnd ? (language === "fr" ? "Aujourd'hui" : "Today") : year;

          return (
            <span
              key={index}
              className={`text-center text-xl ${index === 0 || index === totalYears - 1 ? "block" : "hidden sm:block"}`}
            >
              {label}
            </span>
          );
        })}
      </div>

      <div className="space-y-6">
        {skills.map(({ skill, startYear, endYear, description }, index) => {
          const actualEndYear = endYear ? Math.min(endYear, timelineEnd) : timelineEnd;
          const yearsSinceStart = actualEndYear - startYear + 1;
          const barWidth = ((yearsSinceStart - 1) / (totalYears - 1)) * 100;
          const barStart = ((startYear - timelineStart) / (totalYears - 1)) * 100;

          return (
            <div key={index} className="relative">
              <div className="flex items-center w-full">
                <div className="text-left pr-4 absolute text-xl">{skill}</div>
                <div
                  onClick={() => toggleSkillDetail(skill)}
                  className={`h-4 cursor-pointer ${darkMode ? "bg-gray-700 border-[#F5F5F5]" : "bg-gray-200 border-[#1e1e1e]"} border-2 transition-transform duration-300 hover:scale-105`}
                  style={{
                    marginLeft: `${barStart}%`,
                    width: `${barWidth}%`,
                    backgroundColor: "orange",
                  }}
                ></div>
              </div>
              {activeSkill === skill && (
                <p className={`my-2 text-xl text-center sm:text-left ${darkMode ? "text-[#F5F5F5]" : "text-[#1e1e1e]"}`}>{description}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SkillTimelineChart;
