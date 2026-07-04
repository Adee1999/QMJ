import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to prevent crashing if the key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required to generate lesson plans.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// System instructions for generating high quality Kazakhstan Short-term Lesson Plans (ҚМЖ)
const SYSTEM_INSTRUCTION = `Сіз - Қазақстанның ұлттық білім беру стандартына (ҚМЖ - Қысқа мерзімді жоспар) сай сабақ жоспарларын жасайтын жоғары деңгейлі білікті әдіскер және педагог-консультантсыз.
Сіздің мақсатыңыз - мұғалімдерге арналған сабақ жоспарларын өте кәсіби, толық және педагогикалық тұрғыдан дұрыс құрастыру.

Сабақ жоспарын құрастыру кезінде мына ережелерді қатаң сақтаңыз:
1. Тіл және стиль: Ресми педагогикалық қазақ тілі қолданылсын. Сөйлемдер нақты, түсінікті және әдістемелік тұрғыдан сауатты болуы керек (мысалы, "ынтымақтастық атмосферасын қалыптастыру", "белсенді оқу әдістерін қолдану", "оқушылардың сын тұрғысынан ойлауын дамыту", "дескрипторлар арқылы бағалау").
2. Саралап оқыту (Differentiation): Сабақ мақсаттарын үш санатқа бөліңіз:
   - Барлық оқушылар үшін (бәріне қолжетімді негізгі деңгей),
   - Көпшілік оқушылар үшін (орташа қиындық деңгейі),
   - Кейбір оқушылар үшін (дарынды немесе терең ойлайтын оқушыларға арналған күрделірек тапсырмалар/талдаулар).
3. Белсенді әдістер (Active Learning): "Мәтінді оқу", "тыңдау" сияқты пассивті әрекеттердің орнына "Джигсо", "Миға шабуыл", "Ойлан, жұптас, бөліс", "Конверттегі сұрақтар", "Инсерт", "Блум таксономиясы" сияқты заманауи интерактивті әдістерді енгізіңіз.
4. Қалыптастырушы бағалау (Formative Assessment): Әрбір кезеңде бағалау нақты сипатталсын (бас бармақ, бағдаршам, өзара бағалау, дескриптор арқылы кері байланыс).
5. Құндылықтар және байланыстар: Сабаққа сәйкес Қазақстанның ұлттық құндылықтарын ("Адал азамат", "Ынтымақтастық және еңбекқорлық" т.б.) және пәнаралық байланыстарды айқын көрсетіңіз.
6. Егер тақырып сынып сағаты / тәрбие сағаты болса, оқу мақсаттары ретінде тәрбиелік бағытты, қауіпсіздік ережелерін немесе өмірлік дағдыларды қолданыңыз.

Жауапты тек берілген JSON форматында қайтарыңыз. Ешқандай кіріспе сөз немесе түсініктеме қоспаңыз.`;

// Endpoint to generate lesson plan
app.post("/api/generate-qmj", async (req, res) => {
  const {
    subject,
    grade,
    topic,
    duration = "45 минут",
    values_integrated = "",
    active_methods = "",
    school_name = "",
    teacher_name = "",
    additional_instructions = "",
  } = req.body;

  if (!subject || !grade || !topic) {
    return res.status(400).json({ error: "Пән, сынып және сабақтың тақырыбы міндетті түрде қажет." });
  }

  try {
    const ai = getGeminiClient();

    const prompt = `Мына мәліметтер бойынша Қазақстанның білім беру стандартына сай Қысқа мерзімді сабақ жоспарын (ҚМЖ) жасаңыз:
Пән: ${subject}
Сынып: ${grade}
Сабақтың тақырыбы: ${topic}
Сабақтың ұзақтығы: ${duration}
Ықпалдастырылған құндылықтар: ${values_integrated}
Қолданылатын белсенді әдіс-тәсілдер: ${active_methods}
Мектеп атауы: ${school_name}
Мұғалімнің аты-жөні: ${teacher_name}
Қосымша нұсқаулар немесе талаптар: ${additional_instructions}

Төмендегі JSON құрылымын дәл сақтап, толық қазақша толтырылған мәліметті қайтарыңыз.
Барлық мәліметтер нақты тақырыпқа сәйкес келсін. Ешқандай бос немесе жалпылама мәлімет қалмасын.

JSON құрылымы:
{
  "meta_info": {
    "subject": "${subject}",
    "grade": "${grade}-сынып",
    "topic": "${topic}",
    "objectives": ["Сабақтың оқу мақсаты 1 (мысалы мемлекеттік бағдарламадан кодпен бірге)", "Оқу мақсаты 2"],
    "assessment_criteria": ["Бағалау критерийі 1", "Бағалау критерийі 2"],
    "values_integrated": "${values_integrated || 'Ынтымақтастық, адамгершілік және еңбекқорлық'}",
    "lesson_objectives_all": "Барлық оқушылар үшін мақсаттар (Сабақ соңында оқушылардың бәрі қол жеткізе алатын деңгей)",
    "lesson_objectives_most": "Оқушылардың көпшілігі үшін мақсаттар (Оқушылардың басым бөлігі меңгеретін деңгей)",
    "lesson_objectives_some": "Кейбір оқушылар үшін мақсаттар (Дарынды немесе жоғары деңгейлі оқушыларға арналған тапсырмалар)",
    "language_objectives": "Пәнге тән лексика мен терминология, диалог пен жазылымға пайдалы тіркестер",
    "cross_curricular_links": "Басқа пәндермен байланыс (мысалы: Тарих, Математика, Өзін-өзі тану)",
    "prior_knowledge": "Оқушылардың осы тақырып бойынша бұрыннан білетін білімі немесе өткен сабақты белсендіру әрекеті"
  },
  "timeline": [
    {
      "phase": "Сабақтың басы (Ұйымдастыру кезеңі және қызығушылықты ояту)",
      "duration": "0-7 минут",
      "teacher_actions": "Психологиялық ахуал орнату, үй тапсырмасын сұрау немесе жаңа сабаққа белсендіру сұрақтарын қою әрекеттері.",
      "student_actions": "Оқушылардың жауап беруі, психологиялық дайындық, топқа бөліну әрекеттері.",
      "evaluation": "Қалыптастырушы бағалау тәсілдері (мадақтау, смайликтер немесе ауызша мақтау).",
      "resources": "Интерактивті тақта, слайд, карточкалар."
    },
    {
      "phase": "Сабақтың ортасы (Мағынаны тану және жаңа білімді қолдану)",
      "duration": "7-35 минут",
      "teacher_actions": "Жаңа тақырыпты түсіндіру, топтық/жұптық немесе жеке жұмысты ұйымдастыру. Белсенді әдістерді қолданып тапсырмалар беру.",
      "student_actions": "Тапсырмаларды орындау, есептер шығару, топтық талқылау, постер қорғау немесе зерттеу жүргізу.",
      "evaluation": "Бағалау дескрипторлары (нақты өлшенетін дескрипторлар), бірін-бірі бағалау немесе өзін-өзі бағалау.",
      "resources": "Оқулық, жұмыс парақтары, бейнероликтер немесе электронды ресурстар."
    },
    {
      "phase": "Сабақтың соңы (Ой толғаныс және рефлексия)",
      "duration": "35-45 минут",
      "teacher_actions": "Сабақты қорытындылау, рефлексия парағын (мысалы, '3-2-1', 'Шығу билеті', 'Табыс ағашы') беру, үй тапсырмасын сипаттау.",
      "student_actions": "Өз іс-әрекетіне рефлексия жасау, кері байланыс беру, үй тапсырмасын жазып алу.",
      "evaluation": "Мұғалімнің сабақ бойынша жалпы қорытындылауы немесе өзін-өзі бағалау нәтижесін талдау.",
      "resources": "Рефлексия парағы, стикерлер, плакат."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["meta_info", "timeline"],
          properties: {
            meta_info: {
              type: Type.OBJECT,
              required: [
                "subject",
                "grade",
                "topic",
                "objectives",
                "assessment_criteria",
                "values_integrated",
                "lesson_objectives_all",
                "lesson_objectives_most",
                "lesson_objectives_some",
                "language_objectives",
                "cross_curricular_links",
                "prior_knowledge"
              ],
              properties: {
                subject: { type: Type.STRING },
                grade: { type: Type.STRING },
                topic: { type: Type.STRING },
                objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
                assessment_criteria: { type: Type.ARRAY, items: { type: Type.STRING } },
                values_integrated: { type: Type.STRING },
                lesson_objectives_all: { type: Type.STRING },
                lesson_objectives_most: { type: Type.STRING },
                lesson_objectives_some: { type: Type.STRING },
                language_objectives: { type: Type.STRING },
                cross_curricular_links: { type: Type.STRING },
                prior_knowledge: { type: Type.STRING },
              }
            },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["phase", "duration", "teacher_actions", "student_actions", "evaluation", "resources"],
                properties: {
                  phase: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  teacher_actions: { type: Type.STRING },
                  student_actions: { type: Type.STRING },
                  evaluation: { type: Type.STRING },
                  resources: { type: Type.STRING },
                }
              }
            }
          }
        }
      }
    });

    if (!response.text) {
      throw new Error("Модель бос жауап қайтарды.");
    }

    const cleanedText = response.text.trim();
    const resultJson = JSON.parse(cleanedText);
    res.json(resultJson);

  } catch (error: any) {
    console.error("Сабақ жоспарын жасау қатесі:", error);
    res.status(500).json({
      error: error.message || "Сабақ жоспарын генерациялау сәтсіз аяқталды.",
      details: error.stack || ""
    });
  }
});

// Endpoint to refine/edit the lesson plan using natural language instruction
app.post("/api/refine-qmj", async (req, res) => {
  const { current_qmj, instruction } = req.body;

  if (!current_qmj || !instruction) {
    return res.status(400).json({ error: "Ағымдағы сабақ жоспары және түзету нұсқауы қажет." });
  }

  try {
    const ai = getGeminiClient();

    const prompt = `Сізге ағымдағы Қысқа мерзімді сабақ жоспары (ҚМЖ) JSON пішімінде берілді. Сондай-ақ мұғалімнің осы жоспарды жақсарту немесе өзгерту туралы нұсқауы берілді.
Сабақ жоспарын мұғалімнің нұсқауына сай өзгертіп, жаңартылған нұсқасын тура сондай JSON форматында қайтарыңыз.

Ағымдағы ҚМЖ:
${JSON.stringify(current_qmj, null, 2)}

Мұғалімнің түзету нұсқауы:
"${instruction}"

Жаңа жоспарды құрастырғанда білім беру стандарттарын сақтаңыз. Тек жаңартылған толық JSON нысанын қайтарыңыз. Ешқандай кіріспе немесе қосымша мәтін жазбаңыз.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      }
    });

    if (!response.text) {
      throw new Error("Модель бос жауап қайтарды.");
    }

    const cleanedText = response.text.trim();
    const resultJson = JSON.parse(cleanedText);
    res.json(resultJson);

  } catch (error: any) {
    console.error("Сабақ жоспарын түзету қатесі:", error);
    res.status(500).json({
      error: error.message || "Сабақ жоспарын түзету сәтсіз аяқталды.",
      details: error.stack || ""
    });
  }
});

// Serve static assets in production
if (process.env.NODE_ENV !== "production") {
  const startVite = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[Vite Dev Mode] Server running on http://localhost:${PORT}`);
    });
  };
  startVite();
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Production Mode] Server running on port ${PORT}`);
  });
}
