import React from "react";
import { QMJPlan } from "../types";
import { BookOpen, User, Calendar, Award, Compass, Globe, Info, Sparkles } from "lucide-react";

interface QMJHeaderProps {
  plan: QMJPlan;
  onChange: (updatedPlan: QMJPlan) => void;
  isEditing: boolean;
}

export default function QMJHeader({ plan, onChange, isEditing }: QMJHeaderProps) {
  const handleMetaChange = (key: keyof typeof plan.meta_info, value: any) => {
    onChange({
      ...plan,
      meta_info: {
        ...plan.meta_info,
        [key]: value
      }
    });
  };

  const handleArrayMetaChange = (key: "objectives" | "assessment_criteria", index: number, value: string) => {
    const list = [...plan.meta_info[key]];
    list[index] = value;
    handleMetaChange(key, list);
  };

  const addArrayItem = (key: "objectives" | "assessment_criteria") => {
    const list = [...plan.meta_info[key], "Жаңа жазба..."];
    handleMetaChange(key, list);
  };

  const removeArrayItem = (key: "objectives" | "assessment_criteria", index: number) => {
    const list = plan.meta_info[key].filter((_, i) => i !== index);
    handleMetaChange(key, list);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:border-none print:shadow-none print:rounded-none">
      {/* Lesson Header Banner */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-700 p-6 text-white print:bg-none print:text-slate-900 print:p-0 print:border-b-2 print:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-block bg-teal-500/30 text-teal-100 font-mono text-xs px-2.5 py-1 rounded-full font-medium uppercase tracking-wider mb-2 border border-teal-400/20 print:hidden">
              ҚМЖ Сабақ Жоспарының Паспорты
            </span>
            <div className="print:text-center">
              {isEditing ? (
                <input
                  type="text"
                  value={plan.school_name || ""}
                  onChange={(e) => onChange({ ...plan, school_name: e.target.value })}
                  placeholder="Мектеп атауын енгізіңіз..."
                  className="bg-white/10 text-white font-medium text-lg px-3 py-1.5 rounded border border-white/20 focus:border-white focus:outline-none w-full max-w-xl placeholder:text-teal-200/50"
                />
              ) : (
                <h2 className="text-xl font-bold tracking-tight text-white print:text-slate-900 print:text-center print:text-lg">
                  {plan.school_name || "Жалпы орта білім беретін мектеп"}
                </h2>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-sm print:justify-end">
            <div className="flex items-center gap-2 bg-black/10 px-3 py-1.5 rounded-lg border border-white/10 print:bg-none print:border-none print:p-0">
              <Calendar className="w-4 h-4 text-teal-200 print:hidden" />
              {isEditing ? (
                <input
                  type="text"
                  value={plan.date || ""}
                  onChange={(e) => onChange({ ...plan, date: e.target.value })}
                  placeholder="Күні"
                  className="bg-transparent text-white font-mono focus:outline-none w-24 text-center border-b border-white/20"
                />
              ) : (
                <span className="font-mono">{plan.date || new Date().toLocaleDateString("kk-KZ")}</span>
              )}
            </div>
            <div className="flex items-center gap-2 bg-black/10 px-3 py-1.5 rounded-lg border border-white/10 print:bg-none print:border-none print:p-0">
              <User className="w-4 h-4 text-teal-200 print:hidden" />
              {isEditing ? (
                <input
                  type="text"
                  value={plan.teacher_name || ""}
                  onChange={(e) => onChange({ ...plan, teacher_name: e.target.value })}
                  placeholder="Мұғалімнің аты-жөні"
                  className="bg-transparent text-white focus:outline-none w-48 border-b border-white/20 placeholder:text-teal-200/50"
                />
              ) : (
                <span>{plan.teacher_name || "Педагогтің аты-жөні"}</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 print:text-xs print:grid-cols-3 print:border-slate-300 print:mt-2 print:pt-2">
          <div>
            <span className="text-teal-200/80 text-xs block uppercase tracking-wider print:text-slate-600 print:font-bold">Пән / Предмет</span>
            <span className="text-lg font-bold print:text-sm">{plan.meta_info.subject}</span>
          </div>
          <div>
            <span className="text-teal-200/80 text-xs block uppercase tracking-wider print:text-slate-600 print:font-bold">Сынып / Класс</span>
            <span className="text-lg font-bold print:text-sm">{plan.meta_info.grade}</span>
          </div>
          <div>
            <span className="text-teal-200/80 text-xs block uppercase tracking-wider print:text-slate-600 print:font-bold">Сабақтың тақырыбы / Тема</span>
            <span className="text-lg font-bold print:text-sm">{plan.meta_info.topic}</span>
          </div>
        </div>
      </div>

      {/* Main Passport Passport Data Table */}
      <div className="p-6 space-y-6 print:p-0 print:space-y-4">
        {/* Objectives & Assessment Criteria Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1 print:gap-4">
          {/* Learning Objectives */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 print:bg-none print:border-none print:p-0">
            <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2 print:border-b">
              <h3 className="text-slate-900 font-bold text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal-600 print:hidden" />
                Оқу бағдарламасына сәйкес оқу мақсаттары
              </h3>
              {isEditing && (
                <button
                  onClick={() => addArrayItem("objectives")}
                  className="text-xs bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 px-2 py-1 rounded font-medium cursor-pointer"
                >
                  + Қосу
                </button>
              )}
            </div>
            <ul className="space-y-2 text-xs">
              {plan.meta_info.objectives.map((obj, i) => (
                <li key={i} className="flex gap-2 items-start text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 print:border-none print:p-0">
                  <span className="inline-block bg-teal-100 text-teal-800 rounded px-1.5 py-0.5 font-mono font-bold text-[10px] print:bg-slate-200 print:text-slate-800">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    {isEditing ? (
                      <textarea
                        value={obj}
                        onChange={(e) => handleArrayMetaChange("objectives", i, e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none p-1.5 rounded text-xs"
                        rows={2}
                      />
                    ) : (
                      <p className="leading-relaxed font-medium">{obj}</p>
                    )}
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => removeArrayItem("objectives", i)}
                      className="text-red-500 hover:text-red-700 font-medium px-1 cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Assessment Criteria */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 print:bg-none print:border-none print:p-0">
            <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2 print:border-b">
              <h3 className="text-slate-900 font-bold text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600 print:hidden" />
                Бағалау критерийлері
              </h3>
              {isEditing && (
                <button
                  onClick={() => addArrayItem("assessment_criteria")}
                  className="text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded font-medium cursor-pointer"
                >
                  + Қосу
                </button>
              )}
            </div>
            <ul className="space-y-2 text-xs">
              {plan.meta_info.assessment_criteria.map((crit, i) => (
                <li key={i} className="flex gap-2 items-start text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 print:border-none print:p-0">
                  <span className="inline-block bg-emerald-100 text-emerald-800 rounded px-1.5 py-0.5 font-mono font-bold text-[10px] print:bg-slate-200 print:text-slate-800">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    {isEditing ? (
                      <textarea
                        value={crit}
                        onChange={(e) => handleArrayMetaChange("assessment_criteria", i, e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none p-1.5 rounded text-xs"
                        rows={2}
                      />
                    ) : (
                      <p className="leading-relaxed font-medium">{crit}</p>
                    )}
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => removeArrayItem("assessment_criteria", i)}
                      className="text-red-500 hover:text-red-700 font-medium px-1 cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Lesson Objectives (All, Most, Some) - Highly critical differentiation block */}
        <div className="border border-slate-200 rounded-xl overflow-hidden print:border print:border-slate-300">
          <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2 print:bg-slate-50 print:border-slate-300">
            <Sparkles className="w-4 h-4 text-amber-500 print:hidden" />
            <h4 className="text-slate-800 font-bold text-xs uppercase tracking-wide">Сабақ мақсаттары (Саралау / Дифференциация)</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 print:grid-cols-3 print:divide-x print:divide-slate-300">
            {/* All */}
            <div className="p-4 bg-teal-50/20 print:bg-white">
              <span className="font-bold text-xs text-teal-800 block mb-1.5">Барлық оқушылар үшін:</span>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.lesson_objectives_all}
                  onChange={(e) => handleMetaChange("lesson_objectives_all", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={4}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.lesson_objectives_all}</p>
              )}
            </div>
            {/* Most */}
            <div className="p-4 bg-emerald-50/20 print:bg-white">
              <span className="font-bold text-xs text-emerald-800 block mb-1.5">Оқушылардың көпшілігі үшін:</span>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.lesson_objectives_most}
                  onChange={(e) => handleMetaChange("lesson_objectives_most", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={4}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.lesson_objectives_most}</p>
              )}
            </div>
            {/* Some */}
            <div className="p-4 bg-purple-50/20 print:bg-white">
              <span className="font-bold text-xs text-purple-800 block mb-1.5">Кейбір оқушылар үшін:</span>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.lesson_objectives_some}
                  onChange={(e) => handleMetaChange("lesson_objectives_some", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={4}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.lesson_objectives_some}</p>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Passport Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4 print:text-xs">
          {/* Values, Cross-curricular, language */}
          <div className="space-y-4">
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-2.5 print:border-none print:p-0 print:bg-none">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-600 print:hidden" />
                <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">Құндылықтарды дарыту:</span>
              </div>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.values_integrated}
                  onChange={(e) => handleMetaChange("values_integrated", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={2}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.values_integrated}</p>
              )}
            </div>

            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-2.5 print:border-none print:p-0 print:bg-none">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-600 print:hidden" />
                <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">Пәнаралық байланыс:</span>
              </div>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.cross_curricular_links}
                  onChange={(e) => handleMetaChange("cross_curricular_links", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={2}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.cross_curricular_links}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-2.5 print:border-none print:p-0 print:bg-none">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-600 print:hidden" />
                <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">Тілдік мақсаттар:</span>
              </div>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.language_objectives}
                  onChange={(e) => handleMetaChange("language_objectives", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={2}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.language_objectives}</p>
              )}
            </div>

            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-2.5 print:border-none print:p-0 print:bg-none">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 print:hidden" />
                <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">Бастапқы білім (өткен тақырып):</span>
              </div>
              {isEditing ? (
                <textarea
                  value={plan.meta_info.prior_knowledge}
                  onChange={(e) => handleMetaChange("prior_knowledge", e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:outline-none p-2 rounded text-xs"
                  rows={2}
                />
              ) : (
                <p className="text-slate-700 text-xs leading-relaxed">{plan.meta_info.prior_knowledge}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
