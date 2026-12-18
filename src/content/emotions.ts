export type EmotionShade = {
  id: string;
  name: string;
};

export type EmotionFamily = {
  id: string;
  name: string;
  color: string;
  shades: EmotionShade[];
};

export const emotionFamilies: EmotionFamily[] = [
  {
    id: "alegria",
    name: "Alegría",
    color: "#C4A574",
    shades: [
      { id: "alegria.alegria", name: "Alegría" },
      { id: "alegria.ilusion", name: "Ilusión" },
      { id: "alegria.gratitud", name: "Gratitud" },
      { id: "alegria.orgullo", name: "Orgullo" },
    ],
  },
  {
    id: "calma",
    name: "Calma",
    color: "#8A9A7B",
    shades: [
      { id: "calma.paz", name: "Paz" },
      { id: "calma.alivio", name: "Alivio" },
      { id: "calma.seguridad", name: "Seguridad" },
      { id: "calma.presencia", name: "Presencia" },
    ],
  },
  {
    id: "tristeza",
    name: "Tristeza",
    color: "#7E93A8",
    shades: [
      { id: "tristeza.tristeza", name: "Tristeza" },
      { id: "tristeza.vacio", name: "Vacío" },
      { id: "tristeza.nostalgia", name: "Nostalgia" },
      { id: "tristeza.desanimo", name: "Desánimo" },
    ],
  },
  {
    id: "miedo",
    name: "Miedo",
    color: "#9A8EAE",
    shades: [
      { id: "miedo.ansiedad", name: "Ansiedad" },
      { id: "miedo.inquietud", name: "Inquietud" },
      { id: "miedo.miedo", name: "Miedo" },
      { id: "miedo.agobio", name: "Agobio" },
    ],
  },
  {
    id: "enfado",
    name: "Enfado",
    color: "#C9967A",
    shades: [
      { id: "enfado.enfado", name: "Enfado" },
      { id: "enfado.frustracion", name: "Frustración" },
      { id: "enfado.irritacion", name: "Irritación" },
      { id: "enfado.impaciencia", name: "Impaciencia" },
    ],
  },
  {
    id: "culpa",
    name: "Vergüenza o culpa",
    color: "#C4A3A8",
    shades: [
      { id: "culpa.culpa", name: "Culpa" },
      { id: "culpa.verguenza", name: "Vergüenza" },
      { id: "culpa.inadecuacion", name: "Inadecuación" },
    ],
  },
  {
    id: "sorpresa",
    name: "Sorpresa",
    color: "#D4B483",
    shades: [
      { id: "sorpresa.sorpresa", name: "Sorpresa" },
      { id: "sorpresa.confusion", name: "Confusión" },
    ],
  },
  {
    id: "rechazo",
    name: "Rechazo",
    color: "#A39890",
    shades: [
      { id: "rechazo.rechazo", name: "Rechazo" },
      { id: "rechazo.soledad", name: "Soledad" },
    ],
  },
];

export function findEmotion(id: string) {
  for (const family of emotionFamilies) {
    const shade = family.shades.find((item) => item.id === id);
    if (shade) return { family, shade };
  }
  return null;
}
