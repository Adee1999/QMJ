export interface QMJMetaInfo {
  subject: string;
  grade: string;
  topic: string;
  objectives: string[];
  assessment_criteria: string[];
  values_integrated: string;
  lesson_objectives_all: string;
  lesson_objectives_most: string;
  lesson_objectives_some: string;
  language_objectives: string;
  cross_curricular_links: string;
  prior_knowledge: string;
}

export interface TimelinePhase {
  phase: string;
  duration: string;
  teacher_actions: string;
  student_actions: string;
  evaluation: string;
  resources: string;
}

export interface QMJPlan {
  id: string;
  school_name?: string;
  teacher_name?: string;
  date?: string;
  duration?: string;
  meta_info: QMJMetaInfo;
  timeline: TimelinePhase[];
  created_at: string;
}

export const KAZ_NATIONAL_VALUES = [
  { id: "adal_azamat", name: "Адал азамат (Әділдік, жауапкершілік, адалдық)" },
  { id: "otanshyl", name: "Отаншылдық және мемлекеттік мүдде" },
  { id: "adamgershilik", name: "Адамгершілік (Қамқорлық, жанашырлық, ізеттілік)" },
  { id: "ulttyk_mura", name: "Ұлттық мұраға құрмет және ана тілі" },
  { id: "yntymaktastyk", name: "Ынтымақтастық және еңбекқорлық" },
  { id: "zan_tartip", name: "Заң мен тәртіп (Құқықтық мәдениет, тәртіп)" }
];

export const SUBJECT_TEMPLATES = [
  {
    subject: "Математика",
    grade: "5",
    topic: "Жай бөлшектерді қосу және азайту",
    methods: "Ойлан, жұптас, бөліс; Конверттегі есептер",
    values: "Ынтымақтастық және еңбекқорлық"
  },
  {
    subject: "Қазақ тілі",
    grade: "7",
    topic: "Қазақ халқының салт-дәстүрлері. Одағай сөздер",
    methods: "Джигсо әдісі, РАФТ әдісі",
    values: "Ұлттық мұраға құрмет және ана тілі"
  },
  {
    subject: "Физика",
    grade: "8",
    topic: "Жылу өткізгіштік. Табиғаттағы және техникадағы жылу өткізгіштік",
    methods: "Зерттеу әдісі, Ой толғаныс, Эврика",
    values: "Ынтымақтастық және еңбекқорлық"
  },
  {
    subject: "Сынып сағаты",
    grade: "9",
    topic: "Адалдық пен парасаттылық - адамгершілік негізі",
    methods: "Пікірталас, Кейс-стади, Миға шабуыл",
    values: "Адал азамат (Әділдік, жауапкершілік, адалдық)"
  }
];
