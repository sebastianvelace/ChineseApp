/**
 * HSK 3, units 1-4. Same shape as hsk2-units.mjs. Every line is [hanzi, Spanish, English].
 * A lesson with no grammar point carries a short usage `note`. Everything here is review: "pending".
 */

export const points = {
  "g25-3-3.1.1-3": {
    title: { es: "Repetir número y clasificador", en: "Repeating number and measure word" },
    explanation: {
      es: "Número + clasificador repetido (一句一句, 一个一个) dice «uno por uno». Va delante del verbo y marca que la acción se hace por partes.",
      en: "A repeated number + measure word (一句一句, 一个一个) means «one by one». It goes before the verb and shows the action is done piece by piece.",
    },
    patterns: ["number + measure word + number + measure word + verb"],
    errors: [{ es: "No cambies el número en la segunda parte: 一句两句 dice otra cosa.", en: "Do not change the number in the second half: 一句两句 means something else." }],
    blank: ["一", "一", "一"],
    distract: ["两", "三", "每"],
    examples: [
      ["请一句一句读。", "Lee frase por frase, por favor.", "Please read it sentence by sentence."],
      ["我一页一页看课本。", "Leo el libro de texto página por página.", "I read the textbook page by page."],
      ["同学们一个一个来。", "Los compañeros vienen uno por uno.", "The classmates come one by one."],
    ],
  },
};

export const units = [
  {
    n: 1, icon: "🏫", themes: ["school", "study", "general"], title: { es: "La vida en la escuela", en: "School life" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "班级 es la clase como grupo y 年级 es el curso: 初中二年级 es segundo de secundaria. Para hablar de la escuela se usa 学期 («semestre») y 放假 («empezar vacaciones»).", en: "班级 is the class as a group and 年级 is the school year: 初中二年级 is year two of middle school. To talk about school use 学期 («term») and 放假 («to start a holiday»)." } },
    lessons: [
      { title: { es: "Clase y curso", en: "Class and year" }, words: "班级 初中 年级 校长 学期",
        note: { title: { es: "班级 y 年级", en: "班级 and 年级" }, body: { es: "班级 es el grupo de alumnos y 年级 es el curso al que van. Se dice 初中二年级 para «segundo de secundaria».", en: "班级 is the group of students and 年级 is the year they are in. Say 初中二年级 for «year two of middle school»." }, pattern: "初中 / 小学 + number + 年级" },
        extra: [["我们班级有四十个学生。", "En nuestra clase hay cuarenta alumnos.", "There are forty students in our class."], ["他是初中二年级的学生。", "Es alumno de segundo de secundaria.", "He is a second-year middle school student."], ["校长今天跟我们说话。", "Hoy el director habla con nosotros.", "The principal talks to us today."], ["新学期开始了。", "Empezó el nuevo semestre.", "The new term has started."]] },
      { title: { es: "Llegar y salir", en: "Arriving and leaving" }, words: "迟到 放学 放假 作业 黑板",
        note: { title: { es: "放假 y 放学", en: "放假 and 放学" }, body: { es: "放学 es salir de la escuela al terminar el día; 放假 es empezar las vacaciones.", en: "放学 is leaving school at the end of the day; 放假 is starting a holiday." }, pattern: "放学 / 放假" },
        extra: [["我今天上课迟到了。", "Hoy llegué tarde a clase.", "I was late for class today."], ["放学了，我们一起回家。", "Salimos de clase y volvemos juntos a casa.", "School is over, so we go home together."], ["下个星期放假，你想去哪儿？", "La semana que viene hay vacaciones, ¿adónde quieres ir?", "We have a holiday next week; where do you want to go?"], ["老师在黑板上写了作业。", "El profesor escribió la tarea en la pizarra.", "The teacher wrote the homework on the blackboard."], ["今天的作业很多。", "Hoy hay mucha tarea.", "There is a lot of homework today."]] },
      { title: { es: "Libros y alumnos", en: "Books and students" }, words: "课本 课文 男生 女生 校园",
        note: { title: { es: "男生 y 女生", en: "男生 and 女生" }, body: { es: "男生 y 女生 son «chico» y «chica» en la escuela. 课本 es el libro de texto y 课文 es el texto de una lección.", en: "男生 and 女生 mean «boy» and «girl» at school. 课本 is the textbook and 课文 is the text of a lesson." }, pattern: "男生 / 女生" },
        extra: [["请打开你的课本。", "Abre tu libro de texto, por favor.", "Please open your textbook."], ["这个课文很有意思。", "Este texto es muy interesante.", "This text is very interesting."], ["我们班有二十个男生，十五个女生。", "En mi clase hay veinte chicos y quince chicas.", "My class has twenty boys and fifteen girls."], ["校园里的花很漂亮。", "Las flores del campus son muy bonitas.", "The flowers on campus are very pretty."]] },
      { title: { es: "Apuntes y diccionarios", en: "Notes and dictionaries" }, words: "笔记 笔记本 铅笔 词典 字典",
        note: { title: { es: "词典 y 字典", en: "词典 and 字典" }, body: { es: "字典 explica caracteres y 词典 explica palabras. 笔记 son los apuntes y 笔记本 es el cuaderno donde se escriben.", en: "字典 explains characters and 词典 explains words. 笔记 are notes and 笔记本 is the notebook you write them in." }, pattern: "在 + 笔记本 + 上 + 写" },
        extra: [["我在笔记本上写笔记。", "Escribo apuntes en el cuaderno.", "I write notes in my notebook."], ["这是我的铅笔。", "Este es mi lápiz.", "This is my pencil."], ["请你看一下我的笔记。", "Echa un vistazo a mis apuntes, por favor.", "Please take a look at my notes."], ["我想买一本词典。", "Quiero comprar un diccionario.", "I want to buy a dictionary."], ["字典里有很多汉字。", "En el diccionario de caracteres hay muchos caracteres.", "There are many characters in the character dictionary."]] },
      { title: { es: "Frases y páginas", en: "Sentences and pages" }, words: "句 句子 页 纸 数学", point: "g25-3-3.1.1-3",
        extra: [["这个句子很长。", "Esta oración es larga.", "This sentence is long."], ["请在纸上写汉字。", "Escribe los caracteres en el papel, por favor.", "Please write the characters on paper."], ["我的数学课本在这儿。", "Mi libro de matemáticas está aquí.", "My maths textbook is here."], ["这一页有两个句子。", "Esta página tiene dos oraciones.", "This page has two sentences."]] },
    ],
    dialogue: [
      ["A", "你是几年级的学生？", "¿En qué curso estás?", "Which year are you in?"],
      ["B", "我是初中二年级的。", "Estoy en segundo de secundaria.", "I am in the second year of middle school."],
      ["A", "你们班有多少个学生？", "¿Cuántos alumnos hay en tu clase?", "How many students are in your class?"],
      ["B", "四十个，男生二十个，女生二十个。", "Cuarenta: veinte chicos y veinte chicas.", "Forty: twenty boys and twenty girls."],
    ],
    reading: { topic: "daily", emoji: "🏫", title: { zh: "新学期", es: "El nuevo semestre", en: "A new term" }, summary: { es: "El primer día de un nuevo semestre.", en: "The first day of a new term." },
      sentences: [["我叫李明，是初中二年级的学生。", "Me llamo Li Ming y estoy en segundo de secundaria.", "My name is Li Ming and I am a second-year middle school student."], ["新学期开始了，我们班有四十个学生。", "Empezó el nuevo semestre y en mi clase hay cuarenta alumnos.", "The new term has started and there are forty students in our class."], ["男生有二十个，女生也有二十个。", "Hay veinte chicos y también veinte chicas.", "There are twenty boys and twenty girls."], ["校长今天在校园里跟我们说话，他说新学期大家要好好学习。", "Hoy el director nos habló en el campus y dijo que este semestre todos debemos estudiar mucho.", "Today the principal spoke to us on campus and said everyone should study hard this term."], ["我的课本、笔记本和铅笔都在书包里。", "Mi libro de texto, mi cuaderno y mi lápiz están en la mochila.", "My textbook, notebook and pencil are all in my school bag."], ["今天的作业不多，要写三个句子。", "Hoy no hay mucha tarea; hay que escribir tres oraciones.", "There is not much homework today; I have to write three sentences."], ["放学了，我和同学们一起回家。", "Termina la clase y vuelvo a casa con mis compañeros.", "School is over and I go home with my classmates."]] },
  },
];
