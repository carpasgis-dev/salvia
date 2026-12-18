export const dailyQuestions = [
  "¿Qué ha ocupado más sitio en tu cabeza hoy?",
  "¿Dónde lo notas en el cuerpo?",
  "¿Qué necesitarías ahora mismo, aunque sea pequeño?",
  "¿Qué ha estado bien hoy, aunque sea mínimo?",
  "Si se lo contaras a alguien a quien quieres, ¿qué le dirías?",
  "¿Hay algo que estés exigiendo que salga de una sola manera?",
  "¿Qué podrías dejar suficientemente bien?",
  "¿Qué es un deseo y qué es una exigencia, en lo de hoy?",
  "¿De qué te has dado cuenta al pararte?",
  "¿Qué te apetece hacer con lo que queda de día?",
  "¿Hay alguna regla tuya que hoy esté muy alta de volumen?",
  "¿Qué emoción todavía no has nombrado?",
  "¿Qué es un hecho y qué es una interpretación?",
  "¿Con quién te has sentido un poco más en calma?",
  "¿Qué puedes soltar esta noche?",
  "¿Qué parte de ti ha estado al mando hoy?",
];

export const writingPrompts = [
  "¿Qué ha pasado, solo los hechos?",
  "¿Qué siento en el cuerpo?",
  "¿Qué me estoy contando sobre esto?",
  "¿Qué necesito ahora?",
];

export function dayOfYear(date: Date) {
  const utcDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcStart = Date.UTC(date.getFullYear(), 0, 1);
  return Math.floor((utcDay - utcStart) / 86_400_000);
}

export function questionForDate(date: Date, questions = dailyQuestions) {
  if (questions.length === 0) return "";
  return questions[dayOfYear(date) % questions.length] ?? questions[0];
}
