import type { Locale } from "./types";

/**
 * Grammar patterns in the curriculum are written with English slot names ("subject + 吗？").
 * Spanish readers see each slot name translated; hanzi, letters like A/B/V and punctuation stay as they are.
 */
const ES: Record<string, string> = {
  "A and B opposite": "A y B opuestos",
  "action": "acción",
  "action or description": "acción o descripción",
  "adjective": "adjetivo",
  "adjective phrase": "frase adjetiva",
  "adverb": "adverbio",
  "age": "edad",
  "amount": "cantidad",
  "animal": "animal",
  "body part": "parte del cuerpo",
  "classifier": "clasificador",
  "clause": "oración",
  "come": "venir",
  "comment": "comentario",
  "complement": "complemento",
  "conclusion": "conclusión",
  "condition": "condición",
  "context": "contexto",
  "country": "país",
  "date or quantity": "fecha o cantidad",
  "day": "día",
  "description": "descripción",
  "direction": "dirección",
  "do action": "hacer la acción",
  "drink": "bebida",
  "duration": "duración",
  "food": "comida",
  "fruit": "fruta",
  "go": "ir",
  "go to place": "ir a un lugar",
  "goal": "objetivo",
  "greeting": "saludo",
  "head noun": "sustantivo núcleo",
  "hour": "hora",
  "interjection": "interjección",
  "measure word": "clasificador",
  "minutes": "minutos",
  "modifier": "modificador",
  "month": "mes",
  "name": "nombre",
  "name or question": "nombre o pregunta",
  "new situation": "situación nueva",
  "nominal predicate": "predicado nominal",
  "noun": "sustantivo",
  "noun or pronoun": "sustantivo o pronombre",
  "noun phrase": "frase nominal",
  "number": "número",
  "object": "objeto",
  "object part": "parte del objeto",
  "other": "otro",
  "owner": "dueño",
  "person": "persona",
  "person or thing": "persona o cosa",
  "place": "lugar",
  "plant": "planta",
  "plural subject": "sujeto plural",
  "position": "posición",
  "predicate": "predicado",
  "pronoun": "pronombre",
  "quantity": "cantidad",
  "question": "pregunta",
  "question word": "palabra interrogativa",
  "recipient": "destinatario",
  "reference noun": "sustantivo de referencia",
  "response": "respuesta",
  "result": "resultado",
  "return": "volver",
  "same referent": "mismo referente",
  "situation": "situación",
  "state complement": "complemento de estado",
  "statement": "afirmación",
  "subject": "sujeto",
  "surname": "apellido",
  "take transport": "tomar un transporte",
  "thing": "cosa",
  "time": "tiempo",
  "topic": "tema",
  "vehicle": "vehículo",
  "verb": "verbo",
  "verb phrase": "frase verbal",
  "verb-complement word": "complemento verbal",
  "vs": "vs.",
  "way": "manera",
  "word": "palabra",
  "year": "año",
};

/** Runs of Latin words (with spaces, hyphens and apostrophes inside); single capitals such as A, B or V are kept. */
const SLOT = /[A-Za-z][A-Za-z' -]*[A-Za-z]/g;

/** Slot names in a pattern, for checking that every one has a translation. */
export function patternSlots(pattern: string): string[] {
  return pattern.match(SLOT) ?? [];
}

export function localizePattern(pattern: string, locale: Locale): string {
  if (locale !== "es") return pattern;
  return pattern.replace(SLOT, (slot) => ES[slot] ?? slot);
}
