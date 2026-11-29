/**
 * Copy rules for learner-facing text. Spanish is neutral, with tú (no voseo),
 * and opens questions and exclamations with ¿ and ¡.
 */
const VOSEO = /\b(seguí|observás|tenés|podés|querés|sabés|hacé|decí|mirá|elegí|escribí|escuchá|tocá|probá|andá|vení|fijate|sos)\b/i;

const VOSOTROS = /\b(sois|vosotros|vosotras|vuestr[oa]s?|vais|tenéis|podéis|sabéis|queréis|vale|coger|ordenador|móvil)\b/i;

/** Problems in one string, as short messages. `lang` is "es" or "en". */
export function copyProblems(text, lang) {
  const problems = [];
  if (/ {2,}/.test(text)) problems.push("double space");
  if (/\.\s+\./.test(text)) problems.push('stray ". ."');
  if (/([,;:!?¿¡])\1/.test(text) || /(?<!\.)\.\.(?!\.)/.test(text)) problems.push("doubled punctuation");
  if (/\s[,.;:!?](?!\S*\d)/.test(text.replace(/\s\.\.\./g, ""))) problems.push("space before punctuation");
  if (text !== text.trim()) problems.push("leading or trailing space");
  if (lang === "es") {
    if (VOSEO.test(text)) problems.push(`voseo "${text.match(VOSEO)[0]}"`);
    if (VOSOTROS.test(text)) problems.push(`vosotros form "${text.match(VOSOTROS)[0]}": use ustedes`);
    if (/\bDílos\b/.test(text)) problems.push('"Dílos": write "Dilos"');
    const count = (char) => [...text].filter((c) => c === char).length;
    if (count("?") !== count("¿")) problems.push("question without ¿ (or ¿ without ?)");
    if (count("!") !== count("¡")) problems.push("exclamation without ¡ (or ¡ without !)");
  }
  return problems;
}

/** Walk any JSON value and check every { es, en } pair found. */
export function copyProblemsInJson(value, path = "") {
  const out = [];
  const visit = (node, at) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach((item, index) => visit(item, `${at}[${index}]`));
    for (const lang of ["es", "en"]) {
      if (typeof node[lang] === "string") for (const problem of copyProblems(node[lang], lang)) out.push(`${at}.${lang}: ${problem}`);
      if (Array.isArray(node[lang])) node[lang].forEach((line, index) => typeof line === "string" && copyProblems(line, lang).forEach((problem) => out.push(`${at}.${lang}[${index}]: ${problem}`)));
    }
    for (const [key, child] of Object.entries(node)) visit(child, `${at}.${key}`);
  };
  visit(value, path);
  return out;
}
