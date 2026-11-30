/** HSK 2, units 7-8 (see hsk2-units.mjs for the shape). Every line is [hanzi, Spanish, English]. */

export const points = {
  "g25-2-2.2.1-1": {
    title: { es: "Repetir el verbo: 看看, 学习学习, 听一听", en: "Repeating the verb: 看看, 学习学习, 听一听" },
    explanation: {
      es: "Repetir un verbo lo suaviza y dice «un poco» o «probar»: 看看, 听一听. Los verbos de dos sílabas se repiten enteros: 学习学习.",
      en: "Repeating a verb softens it and means «a little» or «try»: 看看, 听一听. Two-syllable verbs repeat whole: 学习学习.",
    },
    patterns: ["V + V", "V + 一 + V", "VO + VO"],
    errors: [{ es: "No repitas verbos de estado: 喜欢喜欢 no se dice así.", en: "Do not repeat state verbs: 喜欢喜欢 is not said this way." }],
    blank: ["看", "学习", "一"],
    distract: ["很", "也", "现在", "今天"],
    examples: [
      ["你看看这本书。", "Echa un vistazo a este libro.", "Take a look at this book."],
      ["我们学习学习。", "Estudiemos un poco.", "Let's study a little."],
      ["我想听一听。", "Quiero escuchar un momento.", "I would like to have a listen."],
    ],
  },
  "g25-2-2.4.1-1": {
    title: { es: "Adjetivos repetidos: 大大的", en: "Doubled adjectives: 大大的" },
    explanation: {
      es: "Un adjetivo repetido es más vivo: 大大的, 慢慢说. Con 的 describe un nombre; sin 的 va delante del verbo como adverbio.",
      en: "A doubled adjective is more vivid: 大大的, 慢慢说. With 的 it describes a noun; without it, it works as an adverb before the verb.",
    },
    patterns: ["A + A + 的", "A + A + verb"],
    errors: [{ es: "No pongas 很 delante: 很大大的 es incorrecto.", en: "Do not add 很: 很大大的 is wrong." }],
    blank: ["大", "慢", "好"],
    distract: ["小", "快", "很"],
    examples: [
      ["他的眼睛大大的。", "Tiene los ojos grandes.", "His eyes are big and round."],
      ["你慢慢说。", "Habla despacito.", "Speak slowly."],
      ["请好好休息。", "Descansa bien, por favor.", "Please rest well."],
    ],
  },
  "g25-2-3.2.1-1": {
    title: { es: "Frase nominal", en: "The noun phrase" },
    explanation: {
      es: "Un nombre puede llevar delante un atributo (我的书包) o ir unido a otro con 和 (书包和笔). Toda la frase funciona como un nombre.",
      en: "A noun can take a modifier before it (我的书包) or join another with 和 (书包和笔). The whole phrase works like one noun.",
    },
    patterns: ["modifier + 的 + noun", "noun + 和 + noun"],
    errors: [{ es: "El atributo va antes del nombre: 书包我的 es incorrecto.", en: "The modifier goes before the noun: 书包我的 is wrong." }],
    blank: ["我", "和", "老师"],
    distract: ["他", "也", "学生"],
    examples: [
      ["我的新本子很好看。", "Mi cuaderno nuevo es muy bonito.", "My new notebook looks nice."],
      ["书包和笔都是新的。", "La mochila y el lápiz son nuevos.", "The school bag and the pen are both new."],
      ["这是老师的书。", "Este es el libro del profesor.", "This is the teacher's book."],
    ],
  },
  "g25-2-3.2.2-1": {
    title: { es: "Frase verbal", en: "The verb phrase" },
    explanation: {
      es: "Un verbo con su objeto o complemento forma una frase que puede ser sujeto: 看书是我的爱好. Es muy común en chino.",
      en: "A verb with its object or complement forms a phrase that can be a subject: 看书是我的爱好. It is very common in Chinese.",
    },
    patterns: ["verb + object + 是 + …", "verb + object + 很 + adjective"],
    errors: [{ es: "No añadas 的 tras el verbo: 看书的是爱好 cambia el sentido.", en: "Do not add 的 after the verb: 看书的是爱好 changes the meaning." }],
    blank: ["爱好", "有意思", "爱好"],
    distract: ["快乐", "运动"],
    examples: [
      ["看书是我的爱好。", "Leer es mi afición.", "Reading is my hobby."],
      ["学汉语很有意思。", "Estudiar chino es muy interesante.", "Learning Chinese is very interesting."],
      ["打篮球是他的爱好。", "Jugar al baloncesto es su afición.", "Playing basketball is his hobby."],
    ],
  },
  "g25-2-5.4.1-1": {
    title: { es: "Complementos de resultado: 错, 懂, 好, 完", en: "Result complements: 错, 懂, 好, 完" },
    explanation: {
      es: "Detrás del verbo, 错, 懂, 好 y 完 dicen cómo acabó la acción: 听懂 (entender al oír), 写错 (escribir mal), 做完 (terminar de hacer).",
      en: "After a verb, 错, 懂, 好 and 完 tell how the action turned out: 听懂 (understand by hearing), 写错 (write wrongly), 做完 (finish doing).",
    },
    patterns: ["verb + 错 / 懂 / 好 / 完"],
    errors: [{ es: "Para negar usa 没: 我没听懂, no 我不听懂.", en: "Negate with 没: 我没听懂, not 我不听懂." }],
    blank: ["懂", "错", "完"],
    distract: ["好", "会"],
    examples: [
      ["老师说得慢，我听懂了。", "El profesor habla despacio y entendí.", "The teacher spoke slowly and I understood."],
      ["这个词你读错了。", "Leíste mal esta palabra.", "You read this word wrong."],
      ["我吃完饭了。", "Terminé de comer.", "I have finished eating."],
    ],
  },
  "g25-2-5.1-1": {
    title: { es: "Sujeto que recibe la acción", en: "Patient as subject" },
    explanation: {
      es: "Se puede poner al principio lo que recibe la acción: 这本书我看完了. Así se dice «ese libro, yo ya lo leí» sin usar 被.",
      en: "What receives the action can come first: 这本书我看完了. It says «that book, I have finished it» without 被.",
    },
    patterns: ["thing + subject + verb + 了", "thing + verb + 了"],
    errors: [{ es: "No hace falta 被: 这本书被我看完了 suena forzado aquí.", en: "You do not need 被: 这本书被我看完了 sounds forced here." }],
    blank: ["看", "已经", "买"],
    distract: ["写", "做", "了"],
    examples: [
      ["这本书我看完了。", "Este libro ya lo terminé.", "I have finished this book."],
      ["饭已经做好了。", "La comida ya está hecha.", "The meal is already cooked."],
      ["衣服买了。", "La ropa ya se compró.", "The clothes have been bought."],
    ],
  },
  "g25-2-3.2.3-1": {
    title: { es: "Frase adjetival", en: "The adjective phrase" },
    explanation: {
      es: "Un adjetivo con un adverbio delante (很, 不太, 真) forma una frase que describe: 很不错, 不太冷, 真好看.",
      en: "An adjective with an adverb before it (很, 不太, 真) forms a phrase that describes: 很不错, 不太冷, 真好看.",
    },
    patterns: ["adverb + adjective"],
    errors: [{ es: "No pongas el adverbio detrás: 冷不太 es incorrecto.", en: "Do not put the adverb after: 冷不太 is wrong." }],
    blank: ["不错", "不", "真"],
    distract: ["很", "真", "太"],
    examples: [
      ["他的汉语很不错。", "Su chino es bastante bueno.", "His Chinese is pretty good."],
      ["今天不太冷。", "Hoy no hace mucho frío.", "It is not too cold today."],
      ["这个手表真好看。", "Este reloj es realmente bonito.", "This watch looks really nice."],
    ],
  },
  "g25-2-6.3.5-1": {
    title: { es: "是……的: resaltar un dato", en: "是 … 的: stressing a detail" },
    explanation: {
      es: "Cuando algo ya ocurrió y quieres resaltar cuándo, dónde, cómo o quién, usa 是 antes del dato y 的 al final: 我是昨天来的.",
      en: "When something already happened and you want to stress when, where, how or who, put 是 before the detail and 的 at the end: 我是昨天来的.",
    },
    patterns: ["subject + 是 + time / place / way + verb + 的"],
    errors: [{ es: "No uses 了 con este patrón: 我是昨天来了的 es incorrecto.", en: "Do not add 了 here: 我是昨天来了的 is wrong." }],
    blank: "是",
    distract: ["在", "有"],
    examples: [
      ["我是昨天来的。", "Vine ayer.", "I came yesterday."],
      ["他是坐火车去的。", "Fue en tren.", "He went by train."],
      ["这本书是我妈妈送的。", "Este libro lo regaló mi mamá.", "This book was a gift from my mom."],
    ],
  },
  "g25-2-8.1-2": {
    title: { es: "Cantidad aproximada con 几", en: "Approximate amounts with 几" },
    explanation: {
      es: "几 + clasificador es «unos pocos»: 几个人. Detrás de 十 o de una decena es «y tantos»: 十几个, 二十几岁.",
      en: "几 + measure word is «a few»: 几个人. After 十 or a ten it is «something over»: 十几个, 二十几岁.",
    },
    patterns: ["几 + measure word", "十 / 二十 + 几 + measure word"],
    errors: [{ es: "No uses 几 con un número exacto: 三几个 es incorrecto.", en: "Do not use 几 after an exact number: 三几个 is wrong." }],
    blank: "几",
    distract: ["些", "都"],
    examples: [
      ["教室里有十几个学生。", "En el aula hay unos diez y tantos estudiantes.", "There are over ten students in the classroom."],
      ["我有几个朋友。", "Tengo unos cuantos amigos.", "I have a few friends."],
      ["他二十几岁。", "Tiene veintitantos años.", "He is in his twenties."],
    ],
  },
  "g25-2-5.4.4-1": {
    title: { es: "Cuánto dura una acción", en: "How long an action lasts" },
    explanation: {
      es: "La duración va detrás del verbo: 学了两个小时汉语. Si hay objeto, se pone después de la duración.",
      en: "The length of time goes after the verb: 学了两个小时汉语. If there is an object, it comes after the duration.",
    },
    patterns: ["verb + 了 + duration (+ object)"],
    errors: [{ es: "No la pongas antes del verbo: 我两个小时学汉语 expresa otra cosa.", en: "Do not put it before the verb: 我两个小时学汉语 means something else." }],
    blank: ["小时", "三", "一会儿"],
    distract: ["分钟", "天", "年", "两"],
    examples: [
      ["我学了两个小时汉语。", "Estudié chino dos horas.", "I studied Chinese for two hours."],
      ["他在北京住了三年。", "Vivió tres años en Pekín.", "He lived in Beijing for three years."],
      ["我等了一会儿。", "Esperé un rato.", "I waited for a while."],
    ],
  },
  "g25-2-5.4.4-2": {
    title: { es: "Adjetivo + cantidad", en: "Adjective + amount" },
    explanation: {
      es: "Detrás de un adjetivo, una cantidad dice la diferencia exacta: 大两岁 (dos años mayor), 便宜十块 (diez yuanes más barato).",
      en: "After an adjective, an amount gives the exact difference: 大两岁 (two years older), 便宜十块 (ten yuan cheaper).",
    },
    patterns: ["adjective + number + measure word"],
    errors: [{ es: "No pongas 很: 很大两岁 es incorrecto.", en: "Do not add 很: 很大两岁 is wrong." }],
    blank: ["大", "便宜", "贵"],
    distract: ["小", "长", "高"],
    examples: [
      ["我哥哥大两岁。", "Mi hermano mayor me lleva dos años.", "My older brother is two years older."],
      ["这件衣服便宜十块。", "Esta prenda es diez yuanes más barata.", "This piece of clothing is ten yuan cheaper."],
      ["这个手表贵一百块。", "Este reloj es cien yuanes más caro.", "This watch is a hundred yuan more expensive."],
    ],
  },
  "g25-2-2.2.2-1": {
    title: { es: "可能: quizá", en: "可能: maybe" },
    explanation: {
      es: "可能 va delante del verbo y expresa una probabilidad: 他可能不在家. También puede ser adjetivo: 很可能.",
      en: "可能 goes before the verb and expresses a probability: 他可能不在家. It can also be an adjective: 很可能.",
    },
    patterns: ["subject + 可能 + verb"],
    errors: [{ es: "No lo combines con 一定: 可能一定 es contradictorio.", en: "Do not pair it with 一定: 可能一定 is contradictory." }],
    blank: "可能",
    distract: ["现在", "今天"],
    examples: [
      ["他可能不在家。", "Quizá no esté en casa.", "He may not be home."],
      ["明天可能下雨。", "Mañana quizá llueva.", "It might rain tomorrow."],
      ["我可能八点到。", "Quizá llegue a las ocho.", "I may arrive at eight."],
    ],
  },
  "g25-2-4-2": {
    title: { es: "要 / 快要 / 就要……了", en: "要 / 快要 / 就要 … 了" },
    explanation: {
      es: "要……了, 快要……了 y 就要……了 dicen que algo está a punto de ocurrir. 就要 es el más cercano en el tiempo.",
      en: "要 … 了, 快要 … 了 and 就要 … 了 say something is about to happen. 就要 is the closest in time.",
    },
    patterns: ["要 / 快要 / 就要 + verb + 了"],
    errors: [{ es: "No olvides 了 al final: 要下雨 es «va a llover» sin más.", en: "Do not drop 了 at the end: 要下雨 is just «will rain»." }],
    blank: ["要", "就", "快要"],
    distract: ["在", "会"],
    examples: [
      ["要下雨了。", "Va a llover.", "It is going to rain."],
      ["我们就要开学了。", "Pronto empieza el curso.", "School is about to start."],
      ["他快要三十岁了。", "Está a punto de cumplir treinta.", "He is about to turn thirty."],
    ],
  },
  "g25-2-4-3": {
    title: { es: "都……了: ya", en: "都 … 了: already" },
    explanation: {
      es: "都 + hora o edad + 了 expresa sorpresa de que ya sea tanto: 都十点了 («¡ya son las diez!»).",
      en: "都 + time or age + 了 shows surprise that it is already so much: 都十点了 («it is already ten!»).",
    },
    patterns: ["都 + time / age / result + 了"],
    errors: [{ es: "No olvides 了: 都十点 solo es «todos a las diez».", en: "Do not drop 了: 都十点 alone is «all at ten»." }],
    blank: "都",
    distract: ["也", "就"],
    examples: [
      ["都十点了，你还不睡觉？", "Ya son las diez, ¿y todavía no duermes?", "It is already ten and you are still not asleep?"],
      ["他都二十岁了。", "¡Ya tiene veinte años!", "He is already twenty!"],
      ["饭都做好了。", "La comida ya está lista.", "The meal is all ready."],
    ],
  },
  "g25-2-4-1": {
    title: { es: "还是……吧: mejor", en: "还是 … 吧: had better" },
    explanation: {
      es: "还是……吧 propone la mejor opción tras comparar: 你还是别去吧 («mejor no vayas»). Suaviza el consejo.",
      en: "还是 … 吧 proposes the better option after weighing things: 你还是别去吧 («you had better not go»). It softens advice.",
    },
    patterns: ["还是 + verb phrase + 吧"],
    errors: [{ es: "Aquí 还是 no es una pregunta: no pongas 吗.", en: "Here 还是 is not a question: do not add 吗." }],
    blank: "还是",
    examples: [
      ["太冷了，我们还是别出去吧。", "Hace demasiado frío; mejor no salgamos.", "It is too cold; we had better not go out."],
      ["你还是休息一会儿吧。", "Mejor descansa un rato.", "You had better rest for a while."],
      ["这件太贵，我们还是买那件吧。", "Esta es muy cara; mejor compremos aquella.", "This one is too expensive; let's buy that one instead."],
    ],
  },
};

export const units = [
  {
    n: 7, icon: "🎒", themes: ["study", "past", "emotion", "general"], title: { es: "Escuela y estudio", en: "School and study" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Cuando preguntas por una clase se dice 几班; 三班 es «la clase tres». 不好意思 es la forma cortés de disculparse por algo pequeño.", en: "To ask about a class say 几班; 三班 is «class three». 不好意思 is the polite way to excuse yourself for something small." } },
    lessons: [
      { title: { es: "El primer día", en: "The first day" }, words: "班 教室 高中 开学 教", point: "g25-2-2.2.1-1", morePoints: ["g25-2-2.4.1-1"],
        extra: [["他是我的高中同学。", "Es mi compañero de bachillerato.", "He is my high school classmate."], ["开学了，我们去教室。", "Empieza el curso y vamos al aula.", "School has started and we go to the classroom."], ["老师教我们汉语。", "El profesor nos enseña chino.", "The teacher teaches us Chinese."], ["我们班有二十个学生。", "En mi clase hay veinte estudiantes.", "There are twenty students in my class."]] },
      { title: { es: "Útiles escolares", en: "School things" }, words: "书包 本子 笔 词 题", point: "g25-2-3.2.1-1", morePoints: ["g25-2-3.2.2-1"],
        extra: [["我的书包很大。", "Mi mochila es muy grande.", "My school bag is very big."], ["这个词怎么读？", "¿Cómo se lee esta palabra?", "How do you read this word?"], ["这个题我会做。", "Esta pregunta sé hacerla.", "I know how to do this question."], ["我想写这个词。", "Quiero escribir esta palabra.", "I want to write this word."]] },
      { title: { es: "Exámenes", en: "Exams" }, words: "考试 考 完 错 懂", point: "g25-2-5.4.1-1", morePoints: ["g25-2-5.1-1"],
        extra: [["明天我们考试。", "Mañana tenemos examen.", "We have an exam tomorrow."], ["我想考高中。", "Quiero presentarme al bachillerato.", "I want to take the high school exam."], ["这个字我写错了。", "Escribí mal este carácter.", "I wrote this character wrong."], ["你懂了吗？", "¿Ya entendiste?", "Do you understand now?"]] },
      { title: { es: "Lo que recuerdas", en: "What you remember" }, words: "意思 不好意思 不错 记得 忘", point: "g25-2-3.2.3-1", morePoints: ["g25-2-6.1.1-1"],
        extra: [["这个词是什么意思？", "¿Qué significa esta palabra?", "What does this word mean?"], ["不好意思，我忘了。", "Perdón, se me olvidó.", "Sorry, I forgot."], ["我记得你。", "Me acuerdo de ti.", "I remember you."], ["这里的咖啡不错。", "El café de aquí es bueno.", "The coffee here is pretty good."]] },
    ],
    dialogue: [
      ["A", "开学了，你在几班？", "Empezó el curso, ¿en qué clase estás?", "School has started, which class are you in?"],
      ["B", "我在三班，教室在二楼。", "Estoy en la clase tres y el aula está en el segundo piso.", "I am in class three and the classroom is on the second floor."],
      ["A", "老师是谁？", "¿Quién es el profesor?", "Who is the teacher?"],
      ["B", "王老师，她教我们汉语。", "La profesora Wang, nos enseña chino.", "Teacher Wang, she teaches us Chinese."],
      ["A", "她教得怎么样？", "¿Qué tal enseña?", "How well does she teach?"],
      ["B", "她教得很好，我们都听懂了。", "Enseña muy bien y todos entendemos.", "She teaches very well and we all understand."],
    ],
    reading: { topic: "daily", emoji: "🎒", title: { zh: "开学了", es: "Empieza el curso", en: "School starts" }, summary: { es: "El primer día de clase.", en: "The first day of class." },
      sentences: [["今天开学，我去高中。", "Hoy empieza el curso y voy al bachillerato.", "School starts today and I go to high school."], ["我在三班，教室在二楼。", "Estoy en la clase tres y el aula está en el segundo piso.", "I am in class three and the classroom is on the second floor."], ["我的书包里有本子、笔和一本书。", "En mi mochila hay un cuaderno, un lápiz y un libro.", "In my school bag there is a notebook, a pen and a book."], ["老师教我们汉语。", "El profesor nos enseña chino.", "The teacher teaches us Chinese."], ["她说得很慢，我都听懂了。", "Habla despacio y entendí todo.", "She speaks slowly and I understood everything."], ["有一个词我读错了，老师让我再读一次。", "Leí mal una palabra y el profesor me pidió que la leyera otra vez.", "I read one word wrong and the teacher asked me to read it again."], ["老师说，下个星期考试。", "El profesor dice que la semana que viene hay examen.", "The teacher says there is an exam next week."], ["我要好好学习。", "Voy a estudiar mucho.", "I am going to study hard."]] },
  },
  {
    n: 8, icon: "🎂", themes: ["past", "plans", "work", "general"], title: { es: "Fechas y planes", en: "Dates and plans" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para destacar cuándo o cómo ocurrió algo ya pasado se usa 是……的. Para consejos suaves, 还是……吧 es más amable que una orden.", en: "To stress when or how something already happened use 是 … 的. For gentle advice, 还是 … 吧 is kinder than a command." } },
    lessons: [
      { title: { es: "Cumpleaños y fiestas", en: "Birthdays and holidays" }, words: "生日 过年 小时候 从小 时", point: "g25-2-6.3.5-1", morePoints: ["g25-2-8.1-2"],
        extra: [["今天是我的生日。", "Hoy es mi cumpleaños.", "Today is my birthday."], ["我小时候喜欢吃鱼。", "De pequeño me gustaba comer pescado.", "I liked eating fish when I was little."], ["过年的时候，我们回奶奶家。", "En Año Nuevo volvemos a casa de mi abuela.", "At the New Year we go back to Grandma's."], ["我从小就喜欢运动。", "Desde pequeño me gusta el deporte.", "I have liked sports since I was little."]] },
      { title: { es: "Cuánto tiempo", en: "How long" }, words: "有时候 周 开始 准备", point: "g25-2-5.4.4-1", morePoints: ["g25-2-5.4.4-2"],
        extra: [["有时候我早上跑步。", "A veces corro por la mañana.", "Sometimes I run in the morning."], ["这周我很忙。", "Esta semana estoy muy ocupado.", "I am very busy this week."], ["我准备开学。", "Me preparo para el inicio del curso.", "I am getting ready for school."], ["现在开始吧。", "Empecemos ahora.", "Let's start now."]] },
      { title: { es: "Esperanzas y posibilidades", en: "Hopes and chances" }, words: "可能 希望 正 起来", point: "g25-2-2.2.2-1", morePoints: ["g25-2-4-2"],
        extra: [["我希望你来。", "Espero que vengas.", "I hope you will come."], ["他正看书呢。", "Está leyendo.", "He is reading right now."], ["他笑起来了。", "Se echó a reír.", "He started to laugh."]] },
      { title: { es: "Nombres y asuntos", en: "Names and matters" }, words: "事情 姓 姓名", point: "g25-2-4-3", morePoints: ["g25-2-4-1"],
        extra: [["你姓什么？", "¿Cuál es tu apellido?", "What is your surname?"], ["我姓李。", "Me apellido Li.", "My surname is Li."], ["你的姓名是什么？", "¿Cuál es tu nombre completo?", "What is your full name?"], ["这件事情我不知道。", "No sé nada de este asunto.", "I do not know about this matter."]] },
    ],
    dialogue: [
      ["A", "明天是你的生日吧？", "Mañana es tu cumpleaños, ¿verdad?", "Tomorrow is your birthday, right?"],
      ["B", "对，我希望朋友们都来。", "Sí, espero que vengan todos mis amigos.", "Yes, I hope all my friends come."],
      ["A", "我可能八点到。", "Quizá llegue a las ocho.", "I may arrive at eight."],
      ["B", "没关系，我正在准备呢。", "No importa, ahora mismo estoy preparando todo.", "No problem, I am getting everything ready."],
    ],
    reading: { topic: "daily", emoji: "🎂", title: { zh: "我的生日", es: "Mi cumpleaños", en: "My birthday" }, summary: { es: "Un cumpleaños en casa.", en: "A birthday at home." },
      sentences: [["今天是我的生日。", "Hoy es mi cumpleaños.", "Today is my birthday."], ["我小时候，每个生日都在奶奶家。", "De pequeño, todos mis cumpleaños eran en casa de mi abuela.", "When I was little, every birthday was at Grandma's."], ["奶奶会做很多菜，有鱼，有肉。", "Mi abuela cocinaba muchos platos, con pescado y con carne.", "Grandma cooked many dishes, with fish and meat."], ["过年的时候，我们也回奶奶家。", "En Año Nuevo también volvíamos a su casa.", "At the New Year we also went back to her home."], ["现在我在北京工作，有时候很忙。", "Ahora trabajo en Pekín y a veces estoy muy ocupado.", "Now I work in Beijing and I am sometimes very busy."], ["今天朋友们要来，我正在准备。", "Hoy vienen mis amigos y estoy preparándolo todo.", "My friends are coming today and I am getting ready."], ["我希望他们都喜欢我做的菜。", "Espero que a todos les guste la comida que preparo.", "I hope they all like the food I make."], ["可能有十几个人来，我很高兴。", "Quizá vengan unas diez personas y estoy muy contento.", "Over ten people may come and I am very happy."]] },
  },
];
