import type { AnswerValue, FlowType } from "../data/types";
import { distortions, trapIds } from "./distortions";
import { findEmotion } from "./emotions";

export type Answers = Record<string, AnswerValue>;

export type FlowOption = { id: string; label: string; detail?: string };

export type FlowStep = {
  id: string;
  title: string;
  help?: string;
  kind: "info" | "text" | "single" | "multi" | "scale" | "emotions" | "timer" | "fields";
  optional?: boolean;
  placeholder?: string;
  options?: FlowOption[];
  fields?: { id: string; label: string; placeholder?: string; optional?: boolean }[];
  min?: number;
  max?: number;
  minutes?: number;
  maxSelect?: number;
  when?: (answers: Answers) => boolean;
  link?: { href: string; label: string; whenOption?: string };
};

export type FlowDefinition = {
  id: string;
  entryType: FlowType;
  title: string;
  done: string;
  ruleFrom?: string;
  ruleWhen?: (answers: Answers) => boolean;
  steps: FlowStep[];
};

const high = (answers: Answers) => Number(answers.intensity ?? 0) >= 8;
const calmEnough = (answers: Answers) => !high(answers);

const activationFeelings = [
  { id: "escribir", label: "Necesito que me escriba" },
  { id: "enfado", label: "Tengo miedo de que se haya enfadado" },
  { id: "comprobar", label: "Quiero comprobar si sigo importando" },
  { id: "rechazo", label: "Siento rechazo" },
  { id: "no-saber", label: "No soporto no saber qué pasa" },
  { id: "otra", label: "Otra cosa" },
];

export const flows: Record<string, FlowDefinition> = {
  pensamiento: {
    id: "pensamiento",
    entryType: "thought",
    title: "Registro de pensamiento",
    done: "Gracias por mirarlo con calma.",
    ruleFrom: "pensamiento",
    ruleWhen: (answers) => {
      const picked = answers.distorsiones;
      return Array.isArray(picked) && picked.some((item) => typeof item === "string" && trapIds.has(item));
    },
    steps: [
      {
        id: "situacion",
        kind: "text",
        title: "¿Qué ha pasado?",
        help: "Solo hechos. ¿Esto lo grabaría una cámara?",
        placeholder: "Lo que ocurrió, sin la historia.",
      },
      {
        id: "emociones",
        kind: "emotions",
        title: "¿Qué emociones hay?",
        help: "Hasta tres, con su intensidad.",
        optional: true,
      },
      {
        id: "cuerpo",
        kind: "text",
        title: "¿Dónde lo notas en el cuerpo?",
        optional: true,
        placeholder: "Pecho, tripa, mandíbula…",
      },
      {
        id: "pensamiento",
        kind: "text",
        title: "¿Qué pensamiento aparece solo?",
        placeholder: "Con las palabras que usa tu cabeza.",
      },
      {
        id: "creencia",
        kind: "scale",
        title: "¿Cuánto te lo crees?",
        help: "De 0 a 100.",
        min: 0,
        max: 100,
      },
      {
        id: "distorsiones",
        kind: "multi",
        title: "¿Qué trampas reconoces?",
        help: "Puedes marcar varias, o ninguna.",
        optional: true,
        options: distortions.map((item) => ({ id: item.id, label: item.label, detail: item.detail })),
      },
      {
        id: "evidencias",
        kind: "fields",
        title: "Miremos las dos caras.",
        fields: [
          { id: "a-favor", label: "Qué lo apoya", placeholder: "Hechos, no sensaciones." },
          { id: "en-contra", label: "Qué no encaja", placeholder: "También cuenta lo pequeño." },
          { id: "alternativa", label: "Una forma más equilibrada de verlo", placeholder: "Ni rosa ni catástrofe." },
        ],
      },
      {
        id: "reemocion",
        kind: "scale",
        title: "¿Cómo de intensa está ahora la emoción?",
        min: 0,
        max: 10,
      },
      {
        id: "recreencia",
        kind: "scale",
        title: "¿Cuánto te crees ahora el pensamiento?",
        min: 0,
        max: 100,
      },
    ],
  },
  hechos: {
    id: "hechos",
    entryType: "facts",
    title: "Hechos o interpretaciones",
    done: "Separarlo ya cambia un poco el volumen.",
    steps: [
      { id: "hecho", kind: "text", title: "¿Qué ha pasado?", help: "Solo lo que grabaría una cámara." },
      { id: "interpretacion", kind: "text", title: "¿Qué te estás contando sobre eso?" },
      { id: "otra", kind: "text", title: "¿Qué otra lectura cabe?", optional: true },
    ],
  },
  creencia: {
    id: "creencia",
    entryType: "belief",
    title: "Trabajar una creencia",
    done: "La creencia de fondo ya tiene un nombre.",
    ruleFrom: "fondo",
    steps: [
      { id: "inicio", kind: "text", title: "¿Qué pensamiento te está molestando?" },
      { id: "significa", kind: "text", title: "Si eso fuera cierto, ¿qué significaría?" },
      { id: "sobre-ti", kind: "text", title: "Y si eso fuera cierto, ¿qué diría de ti?" },
      { id: "fondo", kind: "text", title: "La creencia de fondo, en una frase." },
      {
        id: "evidencia",
        kind: "fields",
        title: "¿Qué la sostiene y qué no?",
        fields: [
          { id: "sostiene", label: "A favor", optional: true },
          { id: "no", label: "En contra", optional: true },
        ],
      },
    ],
  },
  gratitud: {
    id: "gratitud",
    entryType: "gratitude",
    title: "Tres cosas buenas",
    done: "Gracias por mirar también esto.",
    steps: [
      { id: "una", kind: "text", title: "Algo bueno de hoy, aunque sea mínimo." },
      { id: "dos", kind: "text", title: "Otra cosa." },
      { id: "tres", kind: "text", title: "Y una más.", optional: true },
    ],
  },
  logro: {
    id: "logro",
    entryType: "achievement",
    title: "Un logro pequeño",
    done: "Queda en el frasco, para leerlo en calma.",
    steps: [
      {
        id: "logro",
        kind: "text",
        title: "¿Qué has conseguido, aunque sea pequeño?",
        placeholder: "Levantarme, escribir, parar…",
      },
    ],
  },
  semana: {
    id: "semana",
    entryType: "weekly",
    title: "Resumen de la semana",
    done: "La semana queda guardada en el diario.",
    steps: [
      { id: "bien", kind: "text", title: "¿Qué fue bien?" },
      { id: "costo", kind: "text", title: "¿Qué te costó?" },
      { id: "aprendi", kind: "text", title: "¿Qué aprendiste?" },
    ],
  },
  limites: {
    id: "limites",
    entryType: "boundary",
    title: "Preparar una conversación",
    done: "Ya tienes las palabras. Cuándo decirlas lo eliges tú.",
    steps: [
      { id: "paso", kind: "text", title: "¿Qué pasó?", help: "Hechos." },
      { id: "siento", kind: "text", title: "¿Qué sientes?" },
      { id: "necesito", kind: "text", title: "¿Qué necesitas?" },
      { id: "pido", kind: "text", title: "¿Qué pides, en una frase?" },
      { id: "despues", kind: "text", title: "Si ya hablaste, ¿cómo fue?", optional: true },
    ],
  },
  grounding: {
    id: "grounding",
    entryType: "grounding",
    title: "Grounding 5-4-3-2-1",
    done: "Has vuelto un poco al sitio en el que estás.",
    steps: [
      { id: "antes", kind: "scale", title: "¿Cómo estás ahora?", min: 0, max: 10, optional: true },
      { id: "ver", kind: "text", title: "5 cosas que ves.", help: "Puedes decirlas en voz baja o escribirlas.", optional: true },
      { id: "tocar", kind: "text", title: "4 cosas que puedes tocar.", optional: true },
      { id: "oir", kind: "text", title: "3 sonidos.", optional: true },
      { id: "oler", kind: "text", title: "2 olores.", optional: true },
      { id: "gusto", kind: "text", title: "1 sabor.", optional: true },
      { id: "despues", kind: "scale", title: "¿Cómo estás ahora?", min: 0, max: 10, optional: true },
    ],
  },
  compasion: {
    id: "compasion",
    entryType: "compassion",
    title: "Pausa de autocompasión",
    done: "Puedes tratarte como tratarías a alguien a quien quieres.",
    steps: [
      { id: "antes", kind: "scale", title: "¿Cómo estás ahora?", min: 0, max: 10, optional: true },
      { id: "esto", kind: "info", title: "Esto duele.", help: "No hace falta arreglarlo en este minuto." },
      { id: "comun", kind: "info", title: "El dolor forma parte de vivir.", help: "Otras personas también lo sienten, aunque ahora lo notes en ti." },
      { id: "carta", kind: "text", title: "¿Qué le dirías a alguien a quien quieres, en tu lugar?", placeholder: "Con la voz con la que le escribirías." },
      { id: "ti", kind: "text", title: "Ahora dítelo a ti, con esa misma voz.", optional: true },
      { id: "despues", kind: "scale", title: "¿Cómo estás ahora?", min: 0, max: 10, optional: true },
    ],
  },
  preocupacion: {
    id: "preocupacion",
    entryType: "worry",
    title: "Aparcar una preocupación",
    done: "Queda aparcada. No hace falta resolverla ahora.",
    steps: [
      { id: "texto", kind: "text", title: "¿Qué preocupación quieres dejar aquí?" },
      {
        id: "cuando",
        kind: "single",
        title: "¿Cuándo la miras?",
        options: [
          { id: "hoy", label: "Hoy, en un rato concreto" },
          { id: "manana", label: "Mañana" },
          { id: "semana", label: "Esta semana" },
        ],
      },
      {
        id: "despues",
        kind: "single",
        title: "Cuando la mires: ¿tiene algo que puedas hacer?",
        optional: true,
        options: [
          { id: "act", label: "Tiene un paso concreto" },
          { id: "accept", label: "Toca aceptarla" },
          { id: "done", label: "Ya no hace falta" },
        ],
      },
    ],
  },
  activacion: {
    id: "activacion",
    entryType: "activation",
    title: "Me he activado con mi relación",
    done: "Gracias por pararte antes de actuar.",
    steps: [
      {
        id: "que",
        kind: "multi",
        title: "¿Qué me está pasando?",
        help: "Ponerle nombre ya ayuda. Puedes marcar varias.",
        options: activationFeelings,
      },
      { id: "otra", kind: "text", title: "Si es otra cosa, ¿cuál es?", optional: true },
      { id: "intensity", kind: "scale", title: "¿Cómo de intenso está?", min: 0, max: 10 },
      {
        id: "alto",
        kind: "info",
        title: "Con esta intensidad, primero el cuerpo.",
        help: "Respiración, grounding y aplazar decisiones. Lo demás puede esperar.",
        when: high,
        link: { href: "/respirar", label: "Ir a la respiración" },
      },
      {
        id: "necesito",
        kind: "fields",
        title: "¿Qué necesito de verdad?",
        help: "Una cosa es la necesidad. Otra, el miedo.",
        when: calmEnough,
        fields: [
          { id: "necesidad", label: "Lo que necesito" },
          { id: "temor", label: "Lo que temo" },
        ],
        link: { href: "/flujo/limites", label: "Es una necesidad que quiero hablar" },
      },
      {
        id: "vigilar",
        kind: "fields",
        title: "Dejo de comprobar y vuelvo a mí.",
        help: "Separa el hecho, la interpretación y otra posibilidad.",
        when: calmEnough,
        fields: [
          { id: "hecho", label: "Hecho" },
          { id: "lectura", label: "Interpretación" },
          { id: "otra", label: "Otra posibilidad", optional: true },
        ],
      },
      {
        id: "pausa",
        kind: "timer",
        title: "Quince minutos sin comprobar.",
        help: "Puedes seguir antes si ya estás.",
        minutes: 15,
        when: calmEnough,
      },
      {
        id: "conectar",
        kind: "single",
        title: "¿Quiero conectar o necesito comprobar?",
        help: "Ninguna de las dos está prohibida.",
        when: calmEnough,
        options: [
          { id: "conectar", label: "Quiero conectar, sin culpa" },
          { id: "comprobar", label: "Necesito comprobar: me doy una pausa antes" },
        ],
      },
      {
        id: "cuerpo",
        kind: "info",
        title: "Recuperar la calma.",
        help: "Primero el cuerpo. Después, si quieres, los pensamientos.",
        link: { href: "/respirar", label: "Respirar" },
      },
      {
        id: "despues",
        kind: "scale",
        title: "¿Cómo estás ahora?",
        min: 0,
        max: 10,
      },
      {
        id: "comprobado",
        kind: "single",
        title: "¿Has conseguido dejar de comprobar?",
        help: "Ninguna respuesta es un fracaso.",
        options: [
          { id: "si", label: "Sí" },
          { id: "rato", label: "Durante un rato" },
          { id: "intente", label: "Lo he intentado" },
          { id: "no", label: "No he podido" },
        ],
      },
    ],
  },
  exigencia: {
    id: "exigencia",
    entryType: "demand",
    title: "Estoy siendo demasiado exigente",
    done: "Gracias por darte este margen.",
    ruleFrom: "regla",
    steps: [
      {
        id: "situacion",
        kind: "single",
        title: "¿Qué está pasando?",
        help: "Cuéntalo en una línea. No hace falta que quede perfecto.",
        options: [
          { id: "todo", label: "No he hecho todo lo que quería" },
          { id: "planes", label: "Los planes han cambiado" },
          { id: "manera", label: "Alguien lo hace a su manera" },
          { id: "descanso", label: "Descanso y me siento culpable" },
          { id: "quedo", label: "Algo no ha quedado como quería" },
          { id: "otra", label: "Otra cosa" },
        ],
      },
      {
        id: "emocion",
        kind: "single",
        title: "¿Qué emoción está más presente?",
        options: [
          { id: "frustracion", label: "Frustración" },
          { id: "culpa", label: "Culpa" },
          { id: "ansiedad", label: "Ansiedad" },
          { id: "enfado", label: "Enfado" },
          { id: "impaciencia", label: "Impaciencia" },
          { id: "tristeza", label: "Tristeza" },
        ],
      },
      { id: "intensity", kind: "scale", title: "¿Cómo de intenso está?", min: 0, max: 10 },
      {
        id: "alto",
        kind: "info",
        title: "Con esta intensidad, primero calmamos el cuerpo.",
        help: "Lo demás puede esperar. El episodio queda guardado para retomarlo.",
        when: high,
        link: { href: "/calma/acompaname", label: "Acompáñame" },
      },
      {
        id: "regla",
        kind: "text",
        title: "¿Qué creo que debería estar pasando?",
        help: "Escríbelo tal como suena en tu cabeza, aunque suene duro.",
        placeholder: "Debería… Tengo que… Lo correcto sería…",
        when: calmEnough,
      },
      {
        id: "clase",
        kind: "single",
        title: "¿Es una necesidad, un deseo o una exigencia?",
        help: "No hay respuesta correcta. Solo mira qué encaja mejor.",
        when: calmEnough,
        options: [
          { id: "necesidad", label: "Una necesidad: si no pasa, hay un daño real o un compromiso roto" },
          { id: "deseo", label: "Un deseo: me gustaría, pero puedo estar bien si no pasa" },
          { id: "exigencia", label: "Una exigencia: siento que tiene que pasar, aunque no sé bien por qué" },
          { id: "nose", label: "No lo sé" },
        ],
        link: { href: "/flujo/limites", label: "Quiero preparar cómo pedirlo", whenOption: "necesidad" },
      },
      {
        id: "otra-mirada",
        kind: "single",
        title: "¿Qué otras maneras de verlo hay?",
        help: "Tu manera de verlo es válida. Solo buscamos alguna más.",
        when: (answers) => calmEnough(answers) && answers.clase !== "necesidad",
        options: [
          { id: "amiga", label: "¿Qué le diría a alguien a quien quiero en esta situación?" },
          { id: "semana", label: "¿Cómo lo veré dentro de una semana?" },
          { id: "otra-persona", label: "¿Qué puede tener de bueno para la otra persona hacerlo a su manera?" },
          { id: "de-verdad", label: "¿Qué pasaría de verdad si no sale como esperaba?" },
        ],
      },
      {
        id: "texto-mirada",
        kind: "text",
        title: "Otra manera de verlo.",
        optional: true,
        when: (answers) => calmEnough(answers) && answers.clase !== "necesidad",
      },
      {
        id: "soltar",
        kind: "single",
        title: "¿Qué puedo permitirme soltar?",
        help: "Algo pequeño. No hace falta soltarlo todo.",
        when: (answers) => calmEnough(answers) && answers.clase !== "necesidad",
        options: [
          { id: "manana", label: "Dejarlo para mañana" },
          { id: "suficiente", label: "Dejarlo suficientemente bien" },
          { id: "su-manera", label: "Dejar que lo haga a su manera" },
          { id: "descansar", label: "Descansar aunque quede algo pendiente" },
          { id: "plan", label: "Cambiar el plan sin dar el día por perdido" },
          { id: "propia", label: "Otra cosa" },
        ],
      },
      {
        id: "reformular",
        kind: "text",
        title: "¿Cómo lo dirías ahora?",
        help: "Elijo… Me gustaría… Ahora no necesito…",
        when: (answers) => calmEnough(answers) && answers.clase !== "necesidad",
      },
      {
        id: "accion",
        kind: "text",
        title: "¿Cómo quiero actuar ahora?",
        help: "Desde lo que te importa, no solo desde la presión. Ahora voy a…",
        when: calmEnough,
      },
      {
        id: "final",
        kind: "scale",
        title: "¿Cómo de intenso está ahora?",
        min: 0,
        max: 10,
        when: calmEnough,
      },
    ],
  },
  quiero: {
    id: "quiero",
    entryType: "flexibility",
    title: "¿Quiero o debería?",
    done: "Ya puedes oír de quién es la voz.",
    steps: [
      { id: "pendiente", kind: "text", title: "¿Qué tienes pendiente o sientes que tienes que hacer?" },
      {
        id: "quiero",
        kind: "single",
        title: "¿Realmente quiero hacer esto?",
        options: [
          { id: "si", label: "Sí" },
          { id: "parte", label: "En parte" },
          { id: "no", label: "No" },
          { id: "nose", label: "No lo sé" },
        ],
      },
      { id: "pasaria", kind: "text", title: "¿Qué creo que pasaría si no lo hiciera?" },
      {
        id: "elegir",
        kind: "single",
        title: "¿Lo estoy eligiendo o siento que no tengo alternativa?",
        options: [
          { id: "elijo", label: "Lo elijo" },
          { id: "no", label: "No veo alternativa" },
          { id: "ambos", label: "Un poco de cada" },
        ],
      },
      {
        id: "voz",
        kind: "single",
        title: "¿Qué parte de mí está hablando: mis valores o mi exigencia?",
        options: [
          { id: "valores", label: "Mis valores" },
          { id: "exigencia", label: "Mi exigencia" },
          { id: "ambas", label: "Las dos" },
        ],
      },
      {
        id: "ahora",
        kind: "single",
        title: "¿Cómo lo dirías ahora?",
        options: [
          { id: "elijo", label: "Elijo hacerlo porque me importa" },
          { id: "ritmo", label: "Me gustaría hacerlo, a mi ritmo" },
          { id: "no", label: "Ahora no necesito hacerlo" },
        ],
      },
    ],
  },
  juez: {
    id: "juez",
    entryType: "flexibility",
    title: "El juez interior",
    done: "Puedes ver lo que quieres mejorar sin tratarte mal.",
    ruleFrom: "voz",
    steps: [
      { id: "voz", kind: "text", title: "¿Qué te estás diciendo?", help: "Con sus palabras exactas." },
      {
        id: "estandar",
        kind: "single",
        title: "¿Qué estándar intentas cumplir?",
        options: [
          { id: "perfecto", label: "Hacerlo perfecto" },
          { id: "error", label: "No equivocarme" },
          { id: "todo", label: "Poder con todo" },
          { id: "minuto", label: "Aprovechar cada minuto" },
          { id: "otro", label: "Otro" },
        ],
      },
      {
        id: "realista",
        kind: "single",
        title: "¿Es realista ese estándar?",
        help: "¿Se lo pedirías a alguien a quien quieres?",
        options: [
          { id: "si", label: "Sí" },
          { id: "veces", label: "A veces" },
          { id: "no", label: "No" },
        ],
      },
      { id: "amiga", kind: "text", title: "¿Qué le dirías a alguien a quien quieres en tu misma situación?" },
      {
        id: "amable",
        kind: "text",
        title: "Ahora dítelo a ti, con una voz más amable.",
        help: "Me ha salido peor de lo que quería y me molesta. Puedo corregirlo sin hablarme así.",
        optional: true,
      },
      {
        id: "trampas",
        kind: "multi",
        title: "Si reconoces una trampa, márcala.",
        optional: true,
        options: distortions.map((item) => ({ id: item.id, label: item.label })),
      },
    ],
  },
  manera: {
    id: "manera",
    entryType: "flexibility",
    title: "Mi manera no es la única",
    done: "Tu manera es válida, pero no es la única manera válida.",
    steps: [
      { id: "que", kind: "text", title: "¿Qué está haciendo la otra persona que te cuesta aceptar?" },
      {
        id: "para-ti",
        kind: "single",
        title: "¿Qué es esto para ti?",
        options: [
          { id: "prefiero", label: "Lo que yo prefiero" },
          { id: "correcto", label: "Lo que considero correcto" },
          { id: "necesario", label: "Lo que de verdad es necesario" },
          { id: "acuerdo", label: "Lo que habíamos acordado" },
          { id: "suyo", label: "Algo que le toca decidir a esa persona" },
        ],
      },
      {
        id: "dano",
        kind: "single",
        title: "¿Está perjudicando a alguien o incumpliendo un compromiso?",
        options: [
          { id: "si", label: "Sí" },
          { id: "no", label: "No" },
          { id: "nose", label: "No lo sé" },
        ],
        link: { href: "/flujo/limites", label: "Merece una conversación", whenOption: "si" },
      },
      {
        id: "diferente",
        kind: "single",
        title: "¿O simplemente lo hace de una manera diferente a la mía?",
        when: (answers) => answers.dano !== "si",
        options: [
          { id: "si", label: "Sí" },
          { id: "parte", label: "En parte" },
        ],
      },
      {
        id: "cuesta",
        kind: "text",
        title: "¿Qué me cuesta aceptar de esa diferencia?",
        when: (answers) => answers.dano !== "si",
      },
      {
        id: "permitir",
        kind: "single",
        title: "¿Puedo permitir que tenga su propio ritmo sin corregirlo?",
        when: (answers) => answers.dano !== "si",
        options: [
          { id: "si", label: "Sí" },
          { id: "intento", label: "Lo intento" },
          { id: "no", label: "Ahora no" },
        ],
      },
    ],
  },
  suficiente: {
    id: "suficiente",
    entryType: "flexibility",
    title: "Suficientemente bien",
    done: "Cuando cumpla esto, paro.",
    steps: [
      { id: "que", kind: "text", title: "¿En qué estás trabajando?" },
      { id: "perfecto", kind: "text", title: "¿Qué sería para ti hacerlo perfecto?" },
      {
        id: "nivel",
        kind: "single",
        title: "¿Qué nivel necesita de verdad esta situación?",
        options: [
          { id: "basico", label: "Lo básico" },
          { id: "bien", label: "Bien hecho" },
          { id: "excelente", label: "Excelente" },
        ],
      },
      {
        id: "partes",
        kind: "fields",
        title: "¿Qué es lo importante y qué es accesorio?",
        fields: [
          { id: "importante", label: "Importante" },
          { id: "accesorio", label: "Accesorio" },
        ],
      },
      { id: "paro", kind: "text", title: "¿Cuándo estará suficientemente bien?", placeholder: "Cuando cumpla esto, paro." },
    ],
  },
  inesperado: {
    id: "inesperado",
    entryType: "flexibility",
    title: "Flexibilidad ante lo inesperado",
    done: "El día no ha salido como esperabas, y todavía puedes decidir cómo vivir lo que queda.",
    steps: [
      {
        id: "paso",
        kind: "single",
        title: "¿Qué ha pasado?",
        options: [
          { id: "plan", label: "Tenía un plan y no lo he cumplido" },
          { id: "cambio", label: "Alguien ha cambiado los planes" },
          { id: "tiempo", label: "He perdido tiempo" },
          { id: "otra", label: "Las cosas han salido de otra manera" },
          { id: "todo", label: "No he hecho todo lo que quería" },
        ],
      },
      {
        id: "dia",
        kind: "single",
        title: "¿Cómo estás viendo el día ahora mismo?",
        options: [
          { id: "arruinado", label: "Está arruinado" },
          { id: "no", label: "Ya no merece la pena" },
          { id: "seguir", label: "Me molesta, pero puedo seguir" },
        ],
      },
      {
        id: "cambio",
        kind: "info",
        title: "Todavía puedes decidir cómo vivir lo que queda.",
      },
      {
        id: "queda",
        kind: "single",
        title: "¿Qué te apetece o te importa hacer con lo que queda?",
        options: [
          { id: "descansar", label: "Descansar" },
          { id: "una", label: "Una sola cosa importante" },
          { id: "agradable", label: "Algo agradable" },
          { id: "alguien", label: "Estar con alguien" },
          { id: "nada", label: "Nada en concreto" },
        ],
      },
      { id: "cosa", kind: "text", title: "Una cosa para lo que queda de día." },
    ],
  },
  experimento: {
    id: "experimento",
    entryType: "experiment",
    title: "Experimento",
    done: "Has mirado qué pasaba de verdad, no solo lo que temías.",
    steps: [
      { id: "plantilla", kind: "text", title: "¿Qué vas a probar?" },
      { id: "prediccion", kind: "text", title: "¿Qué crees que pasará?" },
      { id: "creo", kind: "scale", title: "¿Cuánto te lo crees?", min: 0, max: 100 },
      { id: "culpa-esperada", kind: "scale", title: "¿Cuánta culpa esperas sentir?", min: 0, max: 10 },
      {
        id: "durante",
        kind: "info",
        title: "Si aparece la culpa, obsérvala.",
        help: "No hace falta quitarla.",
      },
      { id: "paso", kind: "text", title: "¿Qué ha pasado de verdad?" },
      { id: "culpa-real", kind: "scale", title: "¿Cuánta culpa has sentido?", min: 0, max: 10 },
      { id: "aprendi", kind: "text", title: "¿Qué has aprendido?" },
      { id: "creo-ahora", kind: "scale", title: "¿Cuánto te crees ahora lo que pensabas?", min: 0, max: 100 },
    ],
  },
  segura: {
    id: "segura",
    entryType: "safety",
    title: "Aprender a sentirme segura",
    done: "¿Qué has notado? Si quieres, una frase basta.",
    steps: [
      { id: "practica", kind: "text", title: "¿Qué has practicado?" },
      { id: "notado", kind: "text", title: "¿Qué has notado?", optional: true },
    ],
  },
};

export function activeSteps(flow: FlowDefinition, answers: Answers) {
  return flow.steps.filter((step) => !step.when || step.when(answers));
}

function optionLabel(options: FlowOption[] | undefined, id: string) {
  return options?.find((option) => option.id === id)?.label ?? id;
}

export function summarize(flow: FlowDefinition, answers: Answers) {
  const lines: { label: string; value: string }[] = [];
  for (const step of activeSteps(flow, answers)) {
    if (step.kind === "info" || step.kind === "timer") continue;
    if (step.kind === "fields") {
      for (const field of step.fields ?? []) {
        const value = answers[field.id];
        if (typeof value === "string" && value.trim()) lines.push({ label: field.label, value: value.trim() });
      }
      continue;
    }
    const value = answers[step.id];
    if (typeof value === "string" && value.trim()) {
      const shown = step.kind === "single" ? optionLabel(step.options, value) : value.trim();
      lines.push({ label: step.title, value: shown });
    } else if (typeof value === "number") {
      lines.push({ label: step.title, value: String(value) });
    } else if (Array.isArray(value) && value.length) {
      const shown = value
        .map((item) =>
          typeof item === "string"
            ? optionLabel(step.options, item)
            : `${findEmotion(item.id)?.shade.name ?? "Emoción"} ${item.intensity}`,
        )
        .join(", ");
      lines.push({ label: step.title, value: shown });
    }
  }
  return lines;
}

export function answerReady(step: FlowStep, answers: Answers) {
  if (step.optional || step.kind === "info" || step.kind === "timer") return true;
  if (step.kind === "fields") {
    return (step.fields ?? []).every((field) => field.optional || String(answers[field.id] ?? "").trim().length > 0);
  }
  if (step.kind === "emotions") return true;
  const value = answers[step.id];
  if (step.kind === "scale") return typeof value === "number";
  if (step.kind === "multi") return Array.isArray(value) && value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return false;
}
