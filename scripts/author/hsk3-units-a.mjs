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
      { title: { es: "Clase y curso", en: "Class and year" }, words: "班级 初中 年级 校长 学期", writing: "级",
        note: { title: { es: "班级 y 年级", en: "班级 and 年级" }, body: { es: "班级 es el grupo de alumnos y 年级 es el curso al que van. Se dice 初中二年级 para «segundo de secundaria».", en: "班级 is the group of students and 年级 is the year they are in. Say 初中二年级 for «year two of middle school»." }, pattern: "初中 / 小学 + number + 年级" },
        extra: [["我们班级有四十个学生。", "En nuestra clase hay cuarenta alumnos.", "There are forty students in our class."], ["他是初中二年级的学生。", "Es alumno de segundo de secundaria.", "He is a second-year middle school student."], ["校长今天跟我们说话。", "Hoy el director habla con nosotros.", "The principal talks to us today."], ["新学期开始了。", "Empezó el nuevo semestre.", "The new term has started."]] },
      { title: { es: "Llegar y salir", en: "Arriving and leaving" }, words: "迟到 放学 放假 作业 黑板", writing: "板 放 假 业",
        note: { title: { es: "放假 y 放学", en: "放假 and 放学" }, body: { es: "放学 es salir de la escuela al terminar el día; 放假 es empezar las vacaciones.", en: "放学 is leaving school at the end of the day; 放假 is starting a holiday." }, pattern: "放学 / 放假" },
        extra: [["我今天上课迟到了。", "Hoy llegué tarde a clase.", "I was late for class today."], ["放学了，我们一起回家。", "Salimos de clase y volvemos juntos a casa.", "School is over, so we go home together."], ["下个星期放假，你想去哪儿？", "La semana que viene hay vacaciones, ¿adónde quieres ir?", "We have a holiday next week; where do you want to go?"], ["老师在黑板上写了作业。", "El profesor escribió la tarea en la pizarra.", "The teacher wrote the homework on the blackboard."], ["今天的作业很多。", "Hoy hay mucha tarea.", "There is a lot of homework today."]] },
      { title: { es: "Libros y alumnos", en: "Books and students" }, words: "课本 课文 男生 女生 校园",
        note: { title: { es: "男生 y 女生", en: "男生 and 女生" }, body: { es: "男生 y 女生 son «chico» y «chica» en la escuela. 课本 es el libro de texto y 课文 es el texto de una lección.", en: "男生 and 女生 mean «boy» and «girl» at school. 课本 is the textbook and 课文 is the text of a lesson." }, pattern: "男生 / 女生" },
        extra: [["请打开你的课本。", "Abre tu libro de texto, por favor.", "Please open your textbook."], ["这个课文很有意思。", "Este texto es muy interesante.", "This text is very interesting."], ["我们班有二十个男生，十五个女生。", "En mi clase hay veinte chicos y quince chicas.", "My class has twenty boys and fifteen girls."], ["校园里的花很漂亮。", "Las flores del campus son muy bonitas.", "The flowers on campus are very pretty."]] },
      { title: { es: "Apuntes y diccionarios", en: "Notes and dictionaries" }, words: "笔记 笔记本 铅笔 词典 字典", writing: "典",
        note: { title: { es: "词典 y 字典", en: "词典 and 字典" }, body: { es: "字典 explica caracteres y 词典 explica palabras. 笔记 son los apuntes y 笔记本 es el cuaderno donde se escriben.", en: "字典 explains characters and 词典 explains words. 笔记 are notes and 笔记本 is the notebook you write them in." }, pattern: "在 + 笔记本 + 上 + 写" },
        extra: [["我在笔记本上写笔记。", "Escribo apuntes en el cuaderno.", "I write notes in my notebook."], ["这是我的铅笔。", "Este es mi lápiz.", "This is my pencil."], ["请你看一下我的笔记。", "Echa un vistazo a mis apuntes, por favor.", "Please take a look at my notes."], ["我想买一本词典。", "Quiero comprar un diccionario.", "I want to buy a dictionary."], ["字典里有很多汉字。", "En el diccionario de caracteres hay muchos caracteres.", "There are many characters in the character dictionary."]] },
      { title: { es: "Frases y páginas", en: "Sentences and pages" }, words: "句 句子 页 纸 数学", writing: "句 页 纸", point: "g25-3-3.1.1-3",
        extra: [["这个句子很长。", "Esta oración es larga.", "This sentence is long."], ["请在纸上写汉字。", "Escribe los caracteres en el papel, por favor.", "Please write the characters on paper."], ["我的数学课本在这儿。", "Mi libro de matemáticas está aquí.", "My maths textbook is here."], ["这一页有两个句子。", "Esta página tiene dos oraciones.", "This page has two sentences."]] },
    ],
    dialogue: [
      ["A", "你是几年级的学生？", "¿En qué curso estás?", "Which year are you in?"],
      ["B", "我是初中二年级的。", "Estoy en segundo de secundaria.", "I am in the second year of middle school."],
      ["A", "你们班有多少个学生？", "¿Cuántos alumnos hay en tu clase?", "How many students are in your class?"],
      ["B", "四十个，男生二十个，女生二十个。", "Cuarenta: veinte chicos y veinte chicas.", "Forty: twenty boys and twenty girls."],
    ],
    readings: [
      { topic: "daily", emoji: "🏫", title: { zh: "新学期", es: "El nuevo semestre", en: "A new term" }, summary: { es: "El primer día del semestre en secundaria.", en: "The first day of the middle school term." },
        sentences: [
          ["我叫李明，今年十三岁，是初中二年级的学生。", "Me llamo Li Ming, tengo trece años y estoy en segundo de secundaria.", "My name is Li Ming, I am thirteen, and I am a second-year middle school student."],
          ["九月一日，新学期开始了，同学们早上七点半就来到校园。", "El uno de septiembre empezó el nuevo semestre y los compañeros llegaron al campus a las siete y media de la mañana.", "On September 1, the new term began, and classmates arrived on campus at seven-thirty in the morning."],
          ["我们班级在二楼的教室里，有四十个学生，男生二十个，女生也有二十个。", "Nuestra clase está en el aula del segundo piso; somos cuarenta estudiantes, veinte chicos y veinte chicas.", "Our class is in the second-floor classroom; there are forty students, twenty boys and twenty girls."],
          ["今天早上大家都很早来学校，没有一个同学迟到。", "Esta mañana todos llegaron temprano a la escuela; ni un solo compañero llegó tarde.", "Everyone came to school early this morning; not a single classmate was late."],
          ["八点的时候，校长在校园里跟我们说话，希望大家在新学期好好学习。", "A las ocho el director habló con nosotros en el campus y deseó que todos estudiemos mucho este semestre.", "At eight o'clock, the principal spoke to us on campus and hoped everyone would study hard in the new term."],
          ["回到教室，王老师在黑板上写了新课文的名字和今天的作业。", "Al volver al aula, la profesora Wang escribió en la pizarra el título del texto nuevo y la tarea de hoy.", "Back in the classroom, Teacher Wang wrote the title of the new lesson text and today's homework on the blackboard."],
          ["我打开书包，拿出了汉语课本、笔记本和铅笔。", "Abrí mi mochila y saqué mi libro de chino, mi cuaderno y mi lápiz.", "I opened my bag and took out my Chinese textbook, notebook, and pencil."],
          ["桌子上还有一本词典和一本字典，不会读的字我都可以找一找。", "Sobre la mesa también había un diccionario de palabras y uno de caracteres para poder buscar cualquier carácter que no sepa leer.", "On the desk there were also a word dictionary and a character dictionary so I could look up any character I could not read."],
          ["今天的数学作业不太少，在纸上写五个句子，再读第十页的课文就可以了。", "La tarea de matemáticas de hoy no es poca: basta con escribir cinco oraciones en el papel y leer el texto de la página diez.", "Today's maths homework is not light: writing five sentences on paper and reading the text on page ten is fine."],
          ["下午四点半放学了，我和王兰拿着书包一起走回家，觉得很高兴。", "A las cuatro y media terminaron las clases; Wang Lan y yo volvimos juntos a casa con las mochilas, muy contentos.", "At four-thirty school ended; Wang Lan and I walked home together with our bags, feeling very happy."]
        ],
        question: { prompt: "今天早上同学们什么时候到学校的？", choices: ["大家都早早来到学校", "有五个男生迟到了", "校长和大家一起回家"], answer: 0 } },
      { topic: "daily", emoji: "✏️", title: { zh: "课后的问题", es: "Dudas después de clase", en: "Questions after class" }, summary: { es: "Dos compañeros comparan apuntes y hablan de las vacaciones.", en: "Two classmates compare notes and talk about the holidays." },
        sentences: [
          ["王兰：李明，等一下！今天上午的数学课你都会了吗？", "Wang Lan: ¡Li Ming, espera un momento! ¿Ya sabes hacer todo lo de la clase de matemáticas de esta mañana?", "Wang Lan: Li Ming, wait a moment! Did you get everything from this morning's maths class?"],
          ["李明：第一页和第二页我看会了，第三页的三个题还有点多。", "Li Ming: Entendí la primera y la segunda página, pero los tres ejercicios de la tercera página aún son bastante largos.", "Li Ming: I got pages one and two, though the three problems on page three are still quite a lot."],
          ["王兰：老师在黑板上写了五个句子，我拿铅笔在笔记本上写了笔记，你看一下吧。", "Wang Lan: La profesora escribió cinco frases en la pizarra; yo tomé apuntes con lápiz en mi cuaderno, échales un vistazo.", "Wang Lan: The teacher wrote five sentences on the blackboard; I took notes with a pencil in my notebook, take a look."],
          ["李明：太好了，谢谢你！你的笔记本写得真好，我看一下就知道怎么做了。", "Li Ming: ¡Qué bien, gracias! Tu cuaderno está muy bien escrito; con mirarlo un poco ya sé cómo hacerlo.", "Li Ming: Great, thank you! Your notebook is really well written; taking a quick look and I already know how to do it."],
          ["王兰：对了，汉语课本第十二页的新课文里，有几个字我还不认识。", "Wang Lan: Por cierto, en el texto nuevo de la página doce del libro de chino hay varios caracteres que todavía no conozco.", "Wang Lan: By the way, in the new text on page twelve of the Chinese textbook, there are a few characters I do not know yet."],
          ["李明：我书包里有一本字典，我们一起在教室里找一找，再写到纸上。", "Li Ming: En mi mochila tengo un diccionario de caracteres; los buscamos juntos en el aula y luego los escribimos en un papel.", "Li Ming: I have a character dictionary in my bag; let's look them up together in the classroom and write them on paper."],
          ["王兰：好！还有两个星期就要放假了，放假的时候你想去哪儿？", "Wang Lan: ¡Bien! Y en dos semanas ya empiezan las vacaciones; ¿adónde quieres ir durante las vacaciones?", "Wang Lan: Good! And in two weeks the holidays start; where do you want to go during the break?"],
          ["李明：我要和爸爸妈妈去北京看爷爷奶奶，也想每天读两页课文、写一点笔记。", "Li Ming: Voy a ir a Pekín con mis padres a ver a mis abuelos, y también quiero leer dos páginas de texto y escribir algunos apuntes cada día.", "Li Ming: I am going to Beijing with my parents to see my grandparents, and I also want to read two pages of text and write some notes every day."],
          ["王兰：真好！我们快回家做今天的作业吧，明天早上不要迟到。", "Wang Lan: ¡Qué bien! Volvamos rápido a casa a hacer la tarea de hoy para no llegar tarde mañana por la mañana.", "Wang Lan: That is great! Let's hurry home to do today's homework so we aren't late tomorrow morning."]
        ],
        question: { prompt: "王兰帮了李明什么忙？", choices: ["给他看了数学笔记", "送给他一本新词典", "给他写了黑板上的字"], answer: 0 } },
    ],
  },
];
