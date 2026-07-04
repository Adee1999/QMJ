import React, { useState, useEffect } from "react";
import {
  Sparkles,
  BookOpen,
  Plus,
  Trash2,
  FileDown,
  Printer,
  Copy,
  Check,
  ChevronRight,
  RefreshCw,
  Save,
  Clock,
  Settings,
  Flame,
  AlertTriangle,
  History,
  FileText,
  Compass,
  GraduationCap
} from "lucide-react";
import QMJHeader from "./components/QMJHeader";
import QMJTimeline from "./components/QMJTimeline";
import { QMJPlan, SUBJECT_TEMPLATES, KAZ_NATIONAL_VALUES } from "./types";

export default function App() {
  // Application State
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("5");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("45 минут");
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [activeMethods, setActiveMethods] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  
  // App states
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [activePlan, setActivePlan] = useState<QMJPlan | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [refineInstruction, setRefineInstruction] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  
  // Copy indicators
  const [copiedText, setCopiedText] = useState(false);
  
  // Local history state
  const [savedPlans, setSavedPlans] = useState<QMJPlan[]>([]);
  const [activeTab, setActiveTab] = useState<"new" | "history">("new");
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("qmj_saved_plans_v1");
      if (stored) {
        setSavedPlans(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Сақталған жоспарларды жүктеу қатесі:", e);
    }
  }, []);

  // Save history helper
  const savePlansToStorage = (plans: QMJPlan[]) => {
    localStorage.setItem("qmj_saved_plans_v1", JSON.stringify(plans));
    setSavedPlans(plans);
  };

  // Pre-load template
  const applyTemplate = (tpl: typeof SUBJECT_TEMPLATES[0]) => {
    setSubject(tpl.subject);
    setGrade(tpl.grade);
    setTopic(tpl.topic);
    setActiveMethods(tpl.methods);
    
    // Auto map values
    const foundVal = KAZ_NATIONAL_VALUES.find(v => v.name.includes(tpl.values) || tpl.values.includes(v.name));
    if (foundVal) {
      setSelectedValues([foundVal.name]);
    } else {
      setSelectedValues([tpl.values]);
    }
  };

  // Value multi-select toggle
  const toggleValue = (valueName: string) => {
    if (selectedValues.includes(valueName)) {
      setSelectedValues(selectedValues.filter(v => v !== valueName));
    } else {
      setSelectedValues([...selectedValues, valueName]);
    }
  };

  // Generate Lesson Plan via Backend Express API proxying Gemini
  const handleGenerate = async () => {
    if (!subject.trim()) {
      setErrorMsg("Пән атауын енгізіңіз немесе үлгіден таңдаңыз.");
      return;
    }
    if (!topic.trim()) {
      setErrorMsg("Сабақтың нақты тақырыбын жазыңыз.");
      return;
    }

    setIsGenerating(true);
    setErrorMsg("");
    try {
      const valuesStr = selectedValues.join(", ");
      const response = await fetch("/api/generate-qmj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          grade,
          topic,
          duration,
          values_integrated: valuesStr,
          active_methods: activeMethods,
          school_name: schoolName,
          teacher_name: teacherName,
          additional_instructions: additionalInstructions,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Генерациялау кезінде қате орын алды.");
      }

      const data = await response.json();
      
      const newPlan: QMJPlan = {
        id: "plan_" + Date.now(),
        school_name: schoolName || "№1 жалпы орта білім беретін мектеп",
        teacher_name: teacherName || "Педагогтің аты-жөні",
        date: new Date().toLocaleDateString("kk-KZ"),
        duration,
        meta_info: data.meta_info,
        timeline: data.timeline,
        created_at: new Date().toISOString()
      };

      setActivePlan(newPlan);
      setIsEditing(false);
      
      // Auto save to history
      const updated = [newPlan, ...savedPlans];
      savePlansToStorage(updated);

    } catch (err: any) {
      setErrorMsg(err.message || "Техникалық қате орын алды. Қайталап көріңіз.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Direct edit changes
  const handlePlanChange = (updated: QMJPlan) => {
    setActivePlan(updated);
    // Update in history as well if exists
    const updatedHistory = savedPlans.map(p => p.id === updated.id ? updated : p);
    savePlansToStorage(updatedHistory);
  };

  // Refine Lesson Plan with AI instructions
  const handleRefine = async () => {
    if (!activePlan || !refineInstruction.trim()) return;

    setIsRefining(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/refine-qmj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_qmj: activePlan,
          instruction: refineInstruction,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Түзету кезінде қате орын алды.");
      }

      const data = await response.json();
      
      const refinedPlan: QMJPlan = {
        ...activePlan,
        meta_info: data.meta_info || activePlan.meta_info,
        timeline: data.timeline || activePlan.timeline,
      };

      setActivePlan(refinedPlan);
      setRefineInstruction("");
      
      // Update history
      const updatedHistory = savedPlans.map(p => p.id === refinedPlan.id ? refinedPlan : p);
      savePlansToStorage(updatedHistory);

    } catch (err: any) {
      setErrorMsg("Түзету сәтсіз: " + err.message);
    } finally {
      setIsRefining(false);
    }
  };

  // Delete saved plan
  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Бұл жоспарды өшіруді растайсыз ба?")) {
      const filtered = savedPlans.filter(p => p.id !== id);
      savePlansToStorage(filtered);
      if (activePlan?.id === id) {
        setActivePlan(null);
      }
    }
  };

  // Export functions
  const handlePrint = () => {
    window.print();
  };

  const copyToClipboard = () => {
    if (!activePlan) return;
    
    // Construct neat Markdown layout representing Kazakh state standards
    let md = `# ҚЫСҚА МЕРЗІМДІ САБАҚ ЖОСПАРЫ (ҚМЖ)\n\n`;
    md += `**Мектеп:** ${activePlan.school_name || "Жалпы орта білім беретін мектеп"}\n`;
    md += `**Пән:** ${activePlan.meta_info.subject}\n`;
    md += `**Сынып:** ${activePlan.meta_info.grade}\n`;
    md += `**Сабақтың тақырыбы:** ${activePlan.meta_info.topic}\n`;
    md += `**Педагог:** ${activePlan.teacher_name || "Педагог"}\n`;
    md += `**Күні:** ${activePlan.date || ""}\n`;
    md += `**Сабақ ұзақтығы:** ${activePlan.duration || "45 минут"}\n\n`;
    
    md += `## 1. Оқу мақсаттары\n`;
    activePlan.meta_info.objectives.forEach((obj, idx) => {
      md += `${idx + 1}. ${obj}\n`;
    });
    md += `\n`;

    md += `## 2. Бағалау критерийлері\n`;
    activePlan.meta_info.assessment_criteria.forEach((crit, idx) => {
      md += `${idx + 1}. ${crit}\n`;
    });
    md += `\n`;

    md += `## 3. Сабақ мақсаттары (Саралау)\n`;
    md += `- **Барлық оқушылар:** ${activePlan.meta_info.lesson_objectives_all}\n`;
    md += `- **Көпшілік оқушылар:** ${activePlan.meta_info.lesson_objectives_most}\n`;
    md += `- **Кейбір оқушылар:** ${activePlan.meta_info.lesson_objectives_some}\n\n`;

    md += `## 4. Құндылықтарды дарыту\n${activePlan.meta_info.values_integrated}\n\n`;
    md += `## 5. Пәнаралық байланыстар\n${activePlan.meta_info.cross_curricular_links}\n\n`;
    md += `## 6. Тілдік мақсаттар\n${activePlan.meta_info.language_objectives}\n\n`;
    md += `## 7. Бастапқы білім\n${activePlan.meta_info.prior_knowledge}\n\n`;

    md += `## 8. Сабақтың барысы\n\n`;
    activePlan.timeline.forEach((item) => {
      md += `### ${item.phase} (${item.duration})\n`;
      md += `**Педагогтің әрекеті:**\n${item.teacher_actions}\n\n`;
      md += `**Оқушының әрекеті:**\n${item.student_actions}\n\n`;
      md += `**Бағалау:**\n${item.evaluation}\n\n`;
      md += `**Ресурстар:**\n${item.resources}\n\n`;
      md += `---\n\n`;
    });

    navigator.clipboard.writeText(md);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const downloadJson = () => {
    if (!activePlan) return;
    const blob = new Blob([JSON.stringify(activePlan, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qmj_plan_${activePlan.meta_info.subject.replace(/\s+/g, "_")}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="qmj-root-container" className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col antialiased print:bg-white print:text-black">
      {/* Top Banner & Title Section */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-teal-500 to-emerald-600 text-white rounded-xl shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-teal-800 to-emerald-700 bg-clip-text text-transparent">
                ҚМЖ Конструкторы
              </h1>
              <p className="text-slate-500 text-xs font-medium">
                Қазақстанның ұлттық білім беру стандарттарына сай кәсіби сабақ жоспарлау жүйесі
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveTab("new")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === "new" ? "bg-white text-teal-800 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Жаңа жоспар
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === "history" ? "bg-white text-teal-800 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Жоспарлар мұрағаты
              {savedPlans.length > 0 && (
                <span className="bg-teal-100 text-teal-800 text-[10px] px-1.5 py-0.25 rounded-full font-bold ml-1">
                  {savedPlans.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 print:p-0">
        
        {/* Error notification block */}
        {errorMsg && (
          <div className="no-print bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-start gap-3 shadow-xs">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="text-sm">
              <h5 className="font-bold">Мәселе туындады</h5>
              <p className="mt-0.5 text-xs text-red-600/90 leading-relaxed">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Tab 1: New Plan Generation / Active Workspace */}
        {activeTab === "new" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:block">
            
            {/* Left side: Parameter input panel */}
            <div className="no-print lg:col-span-4 space-y-6">
              
              {/* Template Presets Quick Selection */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                <h3 className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-teal-600" />
                  Пәндік дайын үлгілер
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {SUBJECT_TEMPLATES.map((tpl, i) => (
                    <button
                      key={i}
                      onClick={() => applyTemplate(tpl)}
                      className="text-left text-xs bg-slate-50 hover:bg-teal-50 hover:border-teal-300 border border-slate-200 rounded-lg p-2.5 transition-all group cursor-pointer"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-800 group-hover:text-teal-900">{tpl.subject} ({tpl.grade}-сынып)</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <p className="text-slate-500 line-clamp-1">{tpl.topic}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Parameter Forms */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
                <h3 className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                  Сабақ параметрлері
                </h3>

                {/* Subject & Grade */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">Пән атауы *</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Мыс: Физика"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">Сынып *</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(g => (
                        <option key={g} value={g}>{g}-сынып</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Topic Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Сабақтың тақырыбы *</label>
                  <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Мысалы: Квадрат теңдеулерді шешу немесе Күзгі табиғат тақырыбы..."
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white resize-none"
                    rows={2}
                  />
                </div>

                {/* Duration & Personal details */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">Ұзақтығы</label>
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="45 минут"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">Мұғалім аты-жөні</label>
                    <input
                      type="text"
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      placeholder="А. Смағұлов"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                    />
                  </div>
                </div>

                {/* School Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Мектеп атауы</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Ш. Уәлиханов атындағы лицей"
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                  />
                </div>

                {/* Active methods suggestion */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Белсенді әдіс-тәсілдер</label>
                  <input
                    type="text"
                    value={activeMethods}
                    onChange={(e) => setActiveMethods(e.target.value)}
                    placeholder="Жобалау әдісі, Джигсо, Миға шабуыл..."
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                  />
                </div>

                {/* Custom Instructions */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 flex justify-between">
                    <span>Қосымша нұсқаулар</span>
                    <span className="text-[10px] text-slate-400 font-normal">Ерікті түрде</span>
                  </label>
                  <textarea
                    value={additionalInstructions}
                    onChange={(e) => setAdditionalInstructions(e.target.value)}
                    placeholder="Мысалы: Оқулықтағы 45-беттегі тапсырманы қамту, немесе инклюзивті оқушыға жеке тапсырма қосу..."
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 bg-slate-50 focus:bg-white"
                    rows={3}
                  />
                </div>

                {/* Standard Kazakhstan Values checklist */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-600 block">
                    Дарытылатын құндылықтар (Ұлттық мүдде):
                  </label>
                  <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {KAZ_NATIONAL_VALUES.map((val) => {
                      const isSelected = selectedValues.includes(val.name);
                      return (
                        <button
                          key={val.id}
                          type="button"
                          onClick={() => toggleValue(val.name)}
                          className={`text-left text-[11px] p-2 rounded-lg border transition-all flex items-center gap-2 cursor-pointer ${
                            isSelected
                              ? "bg-teal-50 border-teal-300 text-teal-800 font-medium"
                              : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                            isSelected ? "border-teal-500 bg-teal-500 text-white" : "border-slate-300"
                          }`}>
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                          <span className="line-clamp-1">{val.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Main Action Button */}
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs py-3 rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2 border border-teal-500/10 hover:shadow-lg disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Жоспар құрастырылуда...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-teal-200" />
                      ҚМЖ Сабақ Жоспарын Жасау
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right side: Detailed Active Lesson Plan view / Output */}
            <div className="lg:col-span-8 space-y-6 print:w-full">
              {activePlan ? (
                <>
                  {/* Action Bar for exported documents */}
                  <div className="no-print bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                          isEditing
                            ? "bg-teal-600 border-teal-600 text-white"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        {isEditing ? "Түзетуді аяқтау" : "Тікелей өңдеу режимі"}
                      </button>
                      
                      {isEditing && (
                        <span className="text-[10px] text-teal-600 animate-pulse font-medium">
                          ● Өзгерістер тікелей сақталады
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={copyToClipboard}
                        className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Markdown форматында көшіру"
                      >
                        {copiedText ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Көшірілді!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Мәтінді көшіру
                          </>
                        )}
                      </button>

                      <button
                        onClick={downloadJson}
                        className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                        title="JSON дерекқорын жүктеу"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        JSON Жүктеу
                      </button>

                      <button
                        onClick={handlePrint}
                        className="text-xs bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        A4 Баспаға шығару / PDF
                      </button>
                    </div>
                  </div>

                  {/* Render Core Lesson Plan Document */}
                  <div className="space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 print:p-0 print:border-none print:shadow-none print:rounded-none">
                    
                    {/* Header Details Passport */}
                    <QMJHeader
                      plan={activePlan}
                      onChange={handlePlanChange}
                      isEditing={isEditing}
                    />

                    {/* Timeline Interactive Progress */}
                    <QMJTimeline
                      plan={activePlan}
                      onChange={handlePlanChange}
                      isEditing={isEditing}
                    />
                  </div>

                  {/* AI Refinement & Prompts section */}
                  <div className="no-print bg-slate-800 text-slate-100 rounded-2xl p-6 shadow-md border border-slate-700 space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-teal-500/20 text-teal-400 rounded-lg">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-sm">Жоспарды Жетілдіру (Жасанды Интеллект арқылы түзету)</h4>
                        <p className="text-slate-400 text-xs mt-0.5">Сабақтың мазмұнын, ойындарын немесе бағалау әдістерін табиғи қазақ тіліндегі сұраныспен өзгертіңіз</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={refineInstruction}
                        onChange={(e) => setRefineInstruction(e.target.value)}
                        placeholder="Мысалы: 'Сабақтың ортасына сергіту сәті ретінде тақырыптық блиц-ойын қос' немесе 'Бағалау бөлімдеріне дескрипторларды толықтыр'"
                        className="flex-1 text-xs bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-teal-400 text-slate-100 placeholder:text-slate-500"
                        onKeyDown={(e) => e.key === "Enter" && handleRefine()}
                      />
                      <button
                        onClick={handleRefine}
                        disabled={isRefining || !refineInstruction.trim()}
                        className="bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-bold text-xs px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                      >
                        {isRefining ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Жаңартылуда...
                          </>
                        ) : (
                          <>
                            Түзету
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="text-[10px] text-slate-400 font-bold">Танымал сұраныстар:</span>
                      <button
                        onClick={() => setRefineInstruction("Оқушыларға арналған қалыптастырушы бағалау дескрипторларын нақтылап жаз")}
                        className="text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded-md transition-all cursor-pointer"
                      >
                        + Бағалау дескрипторларын нақтылау
                      </button>
                      <button
                        onClick={() => setRefineInstruction("Сабақ ортасында топтық жұмысты қорғауға арналған постер әдісін енгіз")}
                        className="text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded-md transition-all cursor-pointer"
                      >
                        + Постер қорғау әдісі
                      </button>
                      <button
                        onClick={() => setRefineInstruction("Үй тапсырмасын сараланған түрде (А, В, С деңгейлеріне бөліп) жаз")}
                        className="text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded-md transition-all cursor-pointer"
                      >
                        + Сараланған үй тапсырмасы
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-xs">
                  <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto border border-teal-100">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="font-display font-bold text-slate-800 text-lg">Сабақ жоспары әлі жасалмады</h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Сол жақтағы өрістерге сабақтың пәнін, сыныбын және тақырыбын енгізіңіз немесе дайын пәндік үлгілердің бірін таңдап, <strong className="text-teal-700">«Сабақ жоспарын жасау»</strong> батырмасын басыңыз.
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Saved Plans / History Archive */}
        {activeTab === "history" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display font-bold text-slate-800 text-lg">Жоспарлар мұрағаты</h3>
                <p className="text-slate-500 text-xs">Мұнда сіз бұрын жасаған және сақтаған барлық қысқа мерзімді жоспарларыңыз (ҚМЖ) жинақталған</p>
              </div>
              {savedPlans.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm("Барлық сақталған жоспарларды өшіруді растайсыз ба?")) {
                      savePlansToStorage([]);
                      setActivePlan(null);
                    }
                  }}
                  className="text-xs bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Мұрағатты толық тазарту
                </button>
              )}
            </div>

            {savedPlans.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto border border-slate-100">
                  <History className="w-8 h-8" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <h4 className="font-display font-bold text-slate-800">Мұрағат бос</h4>
                  <p className="text-slate-500 text-xs">Жоспарлар құрастырылғаннан кейін осы бөлімде автоматты түрде сақталып тұрады.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => {
                      setActivePlan(plan);
                      setActiveTab("new");
                    }}
                    className="bg-white border border-slate-200 hover:border-teal-500 rounded-xl p-5 shadow-sm transition-all hover:shadow-md cursor-pointer group flex flex-col justify-between h-56"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                          {plan.meta_info.grade}
                        </span>
                        <button
                          onClick={(e) => handleDeletePlan(plan.id, e)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-slate-50 cursor-pointer"
                          title="Жоспарды өшіру"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h4 className="font-display font-bold text-slate-900 line-clamp-1 group-hover:text-teal-700 transition-colors">
                        {plan.meta_info.topic}
                      </h4>
                      <p className="text-slate-500 text-xs font-mono mt-1">Пән: {plan.meta_info.subject}</p>
                      
                      <div className="mt-3 text-[11px] text-slate-500 space-y-1">
                        <p className="line-clamp-2 italic">“{plan.meta_info.lesson_objectives_all}”</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3 mt-4 flex justify-between items-center text-[10px] text-slate-400">
                      <span className="font-medium">{plan.teacher_name || "Мұғалім"}</span>
                      <span>{plan.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Interactive pedagogical tip footer */}
      <footer className="no-print bg-slate-900 text-slate-400 py-6 mt-auto border-t border-slate-800 text-center text-xs space-y-2">
        <p className="font-semibold text-slate-300">© 2026 ҚМЖ Конструкторы — Ынтымақтастық атмосферасында жасалған.</p>
        <div className="flex flex-wrap items-center justify-center gap-3 text-slate-500 text-[10px]">
          <span>ҚР Білім және ғылым министрлігі стандарттары</span>
          <span>•</span>
          <span>Мұғалімнің көмекшісі</span>
          <span>•</span>
          <span>Қалыптастырушы бағалау дескрипторлары</span>
          <span>•</span>
          <button
            onClick={() => setShowPrivacyModal(true)}
            className="text-teal-400 hover:text-teal-300 underline focus:outline-none cursor-pointer font-bold"
          >
            Құпиялылық саясаты (Privacy Policy)
          </button>
          <span>•</span>
          <button
            onClick={() => setShowTermsModal(true)}
            className="text-teal-400 hover:text-teal-300 underline focus:outline-none cursor-pointer font-bold"
          >
            Пайдалану шарттары (Terms of Service)
          </button>
        </div>
      </footer>

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-teal-100 text-teal-800 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-base">Құпиялылық саясаты</h3>
                  <p className="text-slate-500 text-xs">«ҚМЖ Конструкторы» платформасының ресми құпиялылық құжаты</p>
                </div>
              </div>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                ×
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto text-xs text-slate-700 space-y-5 leading-relaxed text-justify">
              <p className="font-medium text-slate-900">
                Осы Құпиялылық саясаты (бұдан әрі — «Саясат») «ҚМЖ Конструкторы» веб-платформасының (бұдан әрі — «Платформа») пайдаланушыларының жеке деректерін жинау, өңдеу, сақтау және қорғау тәртібін анықтайды. Біз пайдаланушыларымыздың құпиялылығын құрметтейміз және олардың деректерінің қауіпсіздігін қамтамасыз етуге міндеттенеміз.
              </p>

              <hr className="border-slate-100" />

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">1. Қандай деректерді жинаймыз?</h4>
                <p>Біз платформаның тиімді жұмыс істеуі және қызмет көрсету сапасын арттыру мақсатында келесі деректерді жинаймыз:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li><strong>Firebase Authentication деректері:</strong> Google аккаунты арқылы кірген кезде біз сіздің профиль ақпаратыңызды (аты-жөніңіз, электрондық пошта мекенжайы және профиль суреті) аламыз. Телефон арқылы кірген кезде (Phone Login) сіздің телефон нөміріңіз жиналады.</li>
                  <li><strong>Жасалған сабақтар тарихы (Generated Lesson History):</strong> Сіз жасаған Қысқа мерзімді сабақ жоспарлары (ҚМЖ) мен оған енгізілген түзетулер сізге ыңғайлы болуы үшін жергілікті немесе бұлтты жадта сақталады.</li>
                  <li><strong>Техникалық деректер:</strong> Сіздің құрылғыңыздың IP-мекенжайы, браузер түрі, кіру уақыты және сілтеме жасаған веб-сайттар туралы жалпы ақпараттар жүйелік логтарға жазылуы мүмкін.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">2. Google AdSense және Cookie (куки) файлдары</h4>
                <p>Бұл платформа тегін қызмет көрсетеді және оны монетизациялау үшін <strong>Google AdSense</strong> жарнамалық жүйесін қолданады. Осыған байланысты:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li>Google үшінші тарап сатушысы ретінде бұл сайтта жарнама көрсету үшін cookie файлдарын пайдаланады.</li>
                  <li>Google компаниясының <strong>DART cookie</strong> файлдарын пайдалануы оған біздің пайдаланушыларымызға олардың осы Платформаға және Интернеттегі басқа сайттарға кіру тарихы негізінде дербестендірілген жарнамаларды көрсетуге мүмкіндік береді.</li>
                  <li>Пайдаланушылар Google жарнамалары мен мазмұндық желісінің құпиялылық саясаты бетіне өту арқылы DART cookie файлдарын пайдаланудан бас тарта алады. Сіз дербестендірілген жарнама параметрлерін басқару үшін <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline font-medium">adssettings.google.com</a> сілтемесіне өте аласыз немесе браузер параметрлері арқылы куки файлдарын өшіре аласыз.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">3. Деректерді пайдалану мақсаттары</h4>
                <p>Жиналған жеке және техникалық деректер келесі мақсаттарда ғана пайдаланылады:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li>Пайдаланушыны сәйкестендіру және оның сабақтар тарихын сақтап көрсету;</li>
                  <li>Google AI Studio (Gemini API) көмегімен сабақ жоспарларын сапалы генерациялау;</li>
                  <li>Платформаның жұмыс істеу қабілетін жақсарту және техникалық қолдау көрсету;</li>
                  <li>Google AdSense серіктестігі аясында пайдаланушыға қызықты әрі өзекті жарнамаларды ұсыну.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">4. Деректерді сақтау мерзімі және сіздің құқықтарыңыз</h4>
                <p>Пайдаланушылар өз деректері мен құпиялылығын толық басқару құқығына ие:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li><strong>Деректерді жою құқығы:</strong> Сіз жасаған сабақтар тарихын браузер жадынан немесе «Мұрағатты толық тазарту» батырмасы арқылы кез келген уақытта біржола жоя аласыз.</li>
                  <li><strong>Аккаунтты өшіру:</strong> Егер сіз Firebase Auth жүйесіндегі тіркелгіңізді және барлық деректеріңізді серверден өшіргіңіз келсе, платформа әкімшілігіне хабарласа аласыз немесе Платформадағы қолжетімді өшіру тетіктерін пайдалана аласыз.</li>
                  <li>Біз деректерді сіз қызметті пайдалануды тоқтатқанға дейін немесе Саясатта көрсетілген мақсаттарға қол жеткізгенге дейін ғана сақтаймыз.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">5. Үшінші тараптармен деректерді бөлісу және қауіпсіздік</h4>
                <p>Біз сіздің жеке деректеріңізді үшінші тараптарға сатпаймыз немесе жалға бермейміз. Алайда, келесі ресми қызметтермен интеграция жасалған:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li><strong>Google Firebase (Auth & Firestore):</strong> Деректерді қауіпсіз сақтау және пайдаланушыларды сәйкестендіру үшін;</li>
                  <li><strong>Google AI Studio (Gemini API):</strong> Педагогикалық мәтінді өңдеу және сабақтарды құрастыру мақсатында серверлік сұраныстар жіберу үшін (мұнда жеке сәйкестендіру деректеріңіз жіберілмейді).</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">6. Саясатқа өзгерістер енгізу</h4>
                <p>Біз осы Саясатты кез келген уақытта жаңарту құқығын өзімізде қалдырамыз. Өзгерістер осы бетте жарияланған сәттен бастап өз күшіне енеді. Пайдаланушыларға өзгерістерден хабардар болу үшін осы бетті мезгіл-мезгіл тексеріп тұру ұсынылады.</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="font-bold text-slate-900 text-sm">7. Байланыс мәліметтері</h4>
                <p>Осы Құпиялылық саясатына немесе сіздің жеке деректеріңізді өңдеуге қатысты сұрақтарыңыз болса, келесі электрондық пошта арқылы бізге хабарласа аласыз: <a href="mailto:support@qmj-constructor.kz" className="text-teal-600 hover:underline font-medium">support@qmj-constructor.kz</a> немесе Платформаның кері байланыс құралдарын пайдаланыңыз.</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                Түсінікті, жабу
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Terms of Service Modal */}
      {showTermsModal && (
        <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-teal-100 text-teal-800 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-base">Пайдалану шарттары</h3>
                  <p className="text-slate-500 text-xs">«ҚМЖ Конструкторы» платформасының ресми пайдалану келісімі</p>
                </div>
              </div>
              <button
                onClick={() => setShowTermsModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                ×
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto text-xs text-slate-700 space-y-5 leading-relaxed text-justify">
              <p className="font-medium text-slate-900">
                Осы Пайдалану шарттары (бұдан әрі — «Шарттар») «ҚМЖ Конструкторы» веб-платформасын (бұдан әрі — «Платформа») пайдалану тәртібін реттейтін ресми құқықтық құжат болып табылады. Платформаны пайдалану арқылы сіз осы Шарттарды толығымен қабылдайсыз және оларды орындауға міндеттенесіз.
              </p>

              <hr className="border-slate-100" />

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">1. Қызметті рұқсат етілген пайдалану</h4>
                <p>«ҚМЖ Конструкторы» платформасы — мектеп мұғалімдеріне, тәрбиешілерге және басқа да педагогтарға сабақ жоспарларын құрастыруда көмекші құрал ретінде жасалған <strong>толықтай тегін</strong> қызмет көрсету құралы.</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li>Платформаны тек заңды және кәсіби мақсаттарда (педагогикалық жұмыс, сабақ жоспарлау, әдістемелік материалдар әзірлеу) пайдалануға рұқсат етіледі.</li>
                  <li>Платформаға немесе оның серверлік инфрақұрылымына автоматтандырылған сұраныстар (скрипттер, боттар, спам) жіберуге, сондай-ақ жүйенің қалыпты жұмысына кедергі келтіретін кез келген әрекеттерге қатаң тыйым салынады.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">2. Зияткерлік меншік құқығы</h4>
                <p>Платформа пен оның пайдаланушылары арасындағы зияткерлік меншік құқығы келесідей бөлінеді:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li><strong>Пайдаланушының меншігі:</strong> Сіз платформа көмегімен генерациялаған барлық сабақ жоспарларының мәтіндері, тақырыптары және енгізілген педагогикалық мазмұны <strong>сіздің толықтай жеке меншігіңіз</strong> болып табылады. Сіз бұл материалдарды сабақта пайдалануға, таратуға немесе басып шығаруға толық құқылысыз.</li>
                  <li><strong>Платформаның меншігі:</strong> Веб-сайттың дизайны, бағдарламалық коды, интерфейс элементтері, логотиптері, бренд элементтері және қолданылған меншікті алгоритмдер толығымен бізге тиесілі және зияткерлік меншік туралы заңдармен қорғалады. Оларды біздің жазбаша келісімімізсіз көшіруге немесе қайталап пайдалануға тыйым салынады.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">3. Жауапкершілікті шектеу және жасанды интеллект (AI) ескертуі</h4>
                <p>Платформадағы материалдар <strong>Google AI Studio Gemini API</strong> жасанды интеллект технологиясының көмегімен автоматты түрде жасалады. Осыған байланысты келесі маңызды жайттарды назардан тыс қалдырмауыңызды сұраймыз:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600 font-medium text-slate-800">
                  <li><strong>Қателіктердің болу мүмкіндігі:</strong> Жасанды интеллект ұсынған ақпараттар, деректер, терминдер немесе дескрипторлар кей жағдайда дәл емес болуы немесе «галлюцинацияға» ұшырауы (мүлдем жоқ деректерді ойдан шығаруы) мүмкін.</li>
                  <li><strong>Тексеру жауапкершілігі:</strong> Жасалған ҚМЖ жоспарының Қазақстан Республикасының Білім және ғылым министрлігі стандарттарына, мектеп бағдарламасына және нақты пәннің оқу жоспарына сәйкестігін тексеруге <strong>тек қана пайдаланушы (мұғалім) жауапты болады</strong>.</li>
                  <li>Платформа әкімшілігі генерацияланған мазмұнның кез келген қателігіне, сондай-ақ осы материалдарды мектепте немесе басқа оқу орындарында пайдалану нәтижесінде туындаған кез келген зардаптарға жауапты болмайды.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">4. Қызметке және Шарттарға өзгерістер енгізу</h4>
                <p>Біз платформаны үнемі жетілдіріп отырамыз, сондықтан:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600">
                  <li>Платформаның функцияларын, дизайн элементтерін немесе қолжетімділік шарттарын кез келген уақытта ескертусіз өзгерту немесе тоқтату құқығымыз бар.</li>
                  <li>Осы Пайдалану шарттарын өзгерту құқығын да өзімізде қалдырамыз. Жаңа нұсқа осы бетте жарияланған сәттен бастап бірден күшіне енеді.</li>
                </ul>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="font-bold text-slate-900 text-sm">5. Кері байланыс</h4>
                <p>Осы Пайдалану шарттарына байланысты сұрақтарыңыз немесе ұсыныстарыңыз болса, бізге <a href="mailto:support@qmj-constructor.kz" className="text-teal-600 hover:underline font-medium">support@qmj-constructor.kz</a> электрондық поштасы арқылы хабарласуыңызға болады.</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setShowTermsModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                Түсінікті, жабу
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
