export const distortions = [
  { id: "todo-o-nada", label: "Todo o nada", detail: "O perfecto, o no vale." },
  { id: "sobregeneralizacion", label: "Sobregeneralización", detail: "Por una vez, «siempre»." },
  { id: "filtro", label: "Filtro mental", detail: "Solo miro lo que confirma el malestar." },
  { id: "descalificar", label: "Descalificar lo positivo", detail: "Lo bueno no cuenta." },
  { id: "leer-mente", label: "Leer la mente", detail: "Doy por hecho lo que el otro piensa." },
  { id: "futuro", label: "Adivinar el futuro", detail: "Ya sé cómo va a salir." },
  { id: "catastrofismo", label: "Catastrofismo", detail: "Lo peor es lo más probable." },
  { id: "emocional", label: "Razonamiento emocional", detail: "Si lo siento, es verdad." },
  { id: "deberia", label: "Debería", detail: "Hay una regla rígida de cómo tiene que ser." },
  { id: "etiquetar", label: "Etiquetar", detail: "Me pongo, o le pongo, una etiqueta global." },
  { id: "personalizar", label: "Personalizar", detail: "Lo convierto en culpa mía." },
  { id: "culpar", label: "Culpar a otros", detail: "Toda la causa está fuera." },
] as const;

export const trapIds = new Set(["deberia", "todo-o-nada", "etiquetar"]);
