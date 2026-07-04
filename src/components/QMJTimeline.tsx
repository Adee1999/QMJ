import React from "react";
import { QMJPlan, TimelinePhase } from "../types";
import { Clock, BookOpen, Users, Award, Hammer, FileText, ChevronRight } from "lucide-react";

interface QMJTimelineProps {
  plan: QMJPlan;
  onChange: (updatedPlan: QMJPlan) => void;
  isEditing: boolean;
}

export default function QMJTimeline({ plan, onChange, isEditing }: QMJTimelineProps) {
  const handlePhaseChange = (index: number, key: keyof TimelinePhase, value: string) => {
    const newTimeline = [...plan.timeline];
    newTimeline[index] = {
      ...newTimeline[index],
      [key]: value
    };
    onChange({
      ...plan,
      timeline: newTimeline
    });
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 print:border-slate-800">
        <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
          <Clock className="w-5 h-5 text-teal-600 print:hidden" />
          Сабақтың барысы (Сабақтың жоспарланған кезеңдері)
        </h3>
        <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium font-mono print:hidden">
          Жалпы уақыт: {plan.duration || "45 минут"}
        </span>
      </div>

      {/* Screen-Only Interactive Timeline View */}
      <div className="grid grid-cols-1 gap-6 print:hidden">
        {plan.timeline.map((item, index) => {
          // Determine color scheme based on phase index or title
          let phaseColor = "from-teal-500 to-emerald-600";
          let bgLight = "bg-teal-50/10";
          let iconColor = "text-teal-600";
          if (index === 0) {
            phaseColor = "from-blue-500 to-indigo-600";
            bgLight = "bg-blue-50/30";
            iconColor = "text-blue-600";
          } else if (index === 2) {
            phaseColor = "from-amber-500 to-orange-600";
            bgLight = "bg-amber-50/30";
            iconColor = "text-amber-600";
          }

          return (
            <div
              key={index}
              className={`rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md ${bgLight}`}
            >
              {/* Phase Header */}
              <div className="bg-slate-50 border-b border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className={`h-8 w-8 rounded-lg bg-gradient-to-br ${phaseColor} text-white flex items-center justify-center font-bold text-sm shadow-sm`}>
                    {index + 1}
                  </span>
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={item.phase}
                        onChange={(e) => handlePhaseChange(index, "phase", e.target.value)}
                        className="font-bold text-slate-800 bg-white border border-slate-200 rounded px-2 py-0.5 focus:outline-none focus:border-teal-500 text-sm w-full max-w-md"
                      />
                    ) : (
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">{item.phase}</h4>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={item.duration}
                      onChange={(e) => handlePhaseChange(index, "duration", e.target.value)}
                      className="font-mono text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded px-2 py-0.5 focus:outline-none focus:border-teal-500 w-24 text-center"
                    />
                  ) : (
                    <span className="font-mono text-xs font-bold text-slate-600 bg-slate-200/50 px-2.5 py-1 rounded">
                      {item.duration}
                    </span>
                  )}
                </div>
              </div>

              {/* Phase Content Details */}
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Column 1: Teacher & Student Actions */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className={`w-3.5 h-3.5 ${iconColor}`} />
                      Педагогтің әрекеті (Педагогикалық тәсілдер):
                    </label>
                    {isEditing ? (
                      <textarea
                        value={item.teacher_actions}
                        onChange={(e) => handlePhaseChange(index, "teacher_actions", e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-teal-500 min-h-[140px]"
                        rows={5}
                      />
                    ) : (
                      <div className="bg-white border border-slate-100 rounded-lg p-3.5 min-h-[140px] text-xs leading-relaxed text-slate-700 whitespace-pre-line shadow-inner-sm">
                        {item.teacher_actions}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Users className={`w-3.5 h-3.5 ${iconColor}`} />
                      Оқушының әрекеті (Белсенді қатысу):
                    </label>
                    {isEditing ? (
                      <textarea
                        value={item.student_actions}
                        onChange={(e) => handlePhaseChange(index, "student_actions", e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-teal-500 min-h-[120px]"
                        rows={4}
                      />
                    ) : (
                      <div className="bg-white border border-slate-100 rounded-lg p-3.5 min-h-[120px] text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                        {item.student_actions}
                      </div>
                    )}
                  </div>
                </div>

                {/* Column 2: Assessment & Resources */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className={`w-3.5 h-3.5 ${iconColor}`} />
                      Бағалау (Кері байланыс және критерийлер):
                    </label>
                    {isEditing ? (
                      <textarea
                        value={item.evaluation}
                        onChange={(e) => handlePhaseChange(index, "evaluation", e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-teal-500 min-h-[140px]"
                        rows={5}
                      />
                    ) : (
                      <div className="bg-white border border-slate-100 rounded-lg p-3.5 min-h-[140px] text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                        {item.evaluation}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Hammer className={`w-3.5 h-3.5 ${iconColor}`} />
                      Ресурстар (Сілтемелер, оқулық, парақтар):
                    </label>
                    {isEditing ? (
                      <textarea
                        value={item.resources}
                        onChange={(e) => handlePhaseChange(index, "resources", e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-teal-500 min-h-[120px]"
                        rows={4}
                      />
                    ) : (
                      <div className="bg-white border border-slate-100 rounded-lg p-3.5 min-h-[120px] text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                        {item.resources}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Print-Ready Official Table Layout (Standard Kazakhstan QMJ Format) */}
      <div className="hidden print:block w-full overflow-visible">
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold border border-slate-400">
              <th className="border border-slate-400 p-2 text-center w-[12%]">Сабақтың кезеңі / уақыты</th>
              <th className="border border-slate-400 p-2 text-left w-[28%]">Педагогтің әрекеті</th>
              <th className="border border-slate-400 p-2 text-left w-[25%]">Оқушының әрекеті</th>
              <th className="border border-slate-400 p-2 text-left w-[20%]">Бағалау</th>
              <th className="border border-slate-400 p-2 text-left w-[15%]">Ресурстар</th>
            </tr>
          </thead>
          <tbody>
            {plan.timeline.map((item, index) => (
              <tr key={index} className="border border-slate-400">
                <td className="border border-slate-400 p-2 text-center font-bold align-top">
                  <div className="text-slate-800">{item.phase}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">({item.duration})</div>
                </td>
                <td className="border border-slate-400 p-2 align-top whitespace-pre-line text-slate-700 text-justify leading-relaxed">
                  {item.teacher_actions}
                </td>
                <td className="border border-slate-400 p-2 align-top whitespace-pre-line text-slate-700 text-justify leading-relaxed">
                  {item.student_actions}
                </td>
                <td className="border border-slate-400 p-2 align-top whitespace-pre-line text-slate-700 text-justify leading-relaxed">
                  {item.evaluation}
                </td>
                <td className="border border-slate-400 p-2 align-top whitespace-pre-line text-slate-700 leading-relaxed">
                  {item.resources}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
