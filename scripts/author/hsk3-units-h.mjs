/** HSK 3, units 20-22 (see hsk3-units-a.mjs for the shape). Every line is [hanzi, Spanish, English]. */

export const points = {
  "g25-3-3.2.2-8": {
    title: { es: "不怎么样: no muy bueno", en: "不怎么样: not so great" },
    explanation: {
      es: "不怎么样 va al final y dice con suavidad que algo no es muy bueno: 这个饭馆不怎么样.",
      en: "不怎么样 goes at the end and says mildly that something is not very good: 这个饭馆不怎么样.",
    },
    patterns: ["noun + 不怎么样"],
    errors: [{ es: "No añadas 很: 很不怎么样 es incorrecto.", en: "Do not add 很: 很不怎么样 is wrong." }],
    blank: "怎么样",
    distract: ["怎么", "什么"],
    examples: [
      ["这个饭馆不怎么样。", "Este restaurante no es gran cosa.", "This restaurant is not up to much."],
      ["今天的天气不怎么样。", "El tiempo de hoy no es muy bueno.", "Today's weather is not great."],
      ["他的汉语不怎么样。", "Su chino no es gran cosa.", "His Chinese is not very good."],
    ],
  },
  "g25-3-5.1-1": {
    title: { es: "Verbo o adjetivo como sujeto", en: "A verb or adjective as subject" },
    explanation: {
      es: "Un verbo con su objeto o un adjetivo puede ser el sujeto: 学习很重要, 锻炼身体很有用. No necesita 的 ni otro nombre.",
      en: "A verb with its object or an adjective can be the subject: 学习很重要, 锻炼身体很有用. It needs no 的 or extra noun.",
    },
    patterns: ["verb (+ object) + 很 + adjective", "adjective + 是 + …"],
    errors: [{ es: "No añadas 的 tras el verbo: 学习的很重要 cambia el sentido.", en: "Do not add 的 after the verb: 学习的很重要 changes the meaning." }],
    blank: ["重要", "有用", "认真"],
    distract: ["主要", "不同"],
    examples: [
      ["学习很重要。", "Estudiar es importante.", "Studying is important."],
      ["锻炼身体很有用。", "Hacer ejercicio es muy útil.", "Exercising is very useful."],
      ["认真是最重要的。", "Lo más importante es ser serio.", "Being serious is the most important thing."],
    ],
  },
  "g25-3-5.1-2": {
    title: { es: "Una oración como sujeto", en: "A clause as subject" },
    explanation: {
      es: "Una oración entera, a menudo con la forma A不A, puede ser el sujeto de la frase: 他来不来不重要.",
      en: "A whole clause, often in the A不A form, can be the subject of a sentence: 他来不来不重要.",
    },
    patterns: ["clause + predicate"],
    errors: [{ es: "No añadas 是 entre la oración sujeto y el predicado.", en: "Do not add 是 between the subject clause and the predicate." }],
    blank: ["重要", "主要", "没有"],
    distract: ["有用", "不同"],
    examples: [
      ["他来不来不重要。", "Que venga o no es lo de menos.", "Whether he comes or not is not important."],
      ["汉语好不好主要看练习。", "Que el chino sea bueno depende sobre todo de la práctica.", "Whether your Chinese is good mainly depends on practice."],
      ["你们去不去没有关系。", "Da igual que vayan o no.", "It does not matter whether you go or not."],
    ],
  },
  "g25-3-6.2.4-2": {
    title: { es: "A跟B一样: igual que", en: "A跟B一样: the same as" },
    explanation: {
      es: "A跟B一样 dice que dos cosas son iguales: 我的手机跟你的一样. La negación es 不一样.",
      en: "A跟B一样 says two things are the same: 我的手机跟你的一样. The negative is 不一样.",
    },
    patterns: ["A + 跟 + B + 一样"],
    errors: [{ es: "Para negar usa 不一样, no 没一样.", en: "Negate with 不一样, not 没一样." }],
    blank: "一样",
    distract: ["已经", "可能"],
    examples: [
      ["我的手机跟你的一样。", "Mi celular es igual que el tuyo.", "My phone is the same as yours."],
      ["这个跟那个一样。", "Este es igual que aquel.", "This one is the same as that one."],
      ["他的名字跟我的一样。", "Su nombre es igual que el mío.", "His name is the same as mine."],
    ],
  },
  "g25-3-6.2.4-3": {
    title: { es: "A跟B一样 + adjetivo", en: "A跟B一样 + adjective" },
    explanation: {
      es: "Si se añade un adjetivo, se dice en qué son iguales: 我跟他一样高 («soy tan alto como él»).",
      en: "Adding an adjective says in what way they are the same: 我跟他一样高 («I am as tall as he is»).",
    },
    patterns: ["A + 跟 + B + 一样 + adjective"],
    errors: [{ es: "No pongas 很 delante del adjetivo.", en: "Do not put 很 before the adjective." }],
    blank: "一样",
    distract: ["已经", "可能"],
    examples: [
      ["我跟他一样高。", "Soy tan alto como él.", "I am as tall as he is."],
      ["这个房子跟那个一样大。", "Esta casa es tan grande como aquella.", "This house is as big as that one."],
      ["今天跟昨天一样冷。", "Hoy hace tanto frío como ayer.", "Today is as cold as yesterday."],
    ],
  },
  "g25-3-4-8": {
    title: { es: "X什么(啊): reproche o negación", en: "X什么(啊): reproach or denial" },
    explanation: {
      es: "Verbo o adjetivo + 什么 (啊) no pregunta: rechaza la idea. 急什么 significa «¿para qué tanta prisa?».",
      en: "Verb or adjective + 什么 (啊) is not a question: it rejects the idea. 急什么 means «what is the hurry?».",
    },
    patterns: ["verb / adjective + 什么 (啊)"],
    errors: [{ es: "Es coloquial: no lo uses con superiores.", en: "It is colloquial: do not use it with superiors." }],
    blank: "什么",
    distract: ["怎么", "为什么"],
    examples: [
      ["急什么，时间还早。", "¿Para qué tanta prisa? Aún es temprano.", "What is the hurry? It is still early."],
      ["怕什么，我在这儿。", "¿De qué tienes miedo? Estoy aquí.", "What is there to fear? I am here."],
      ["哭什么啊，别难过。", "¿Por qué lloras? No estés triste.", "Why cry? Don't be sad."],
    ],
  },
  "g25-3-3.1.1-1": {
    title: { es: "Aposición", en: "Appositive phrase" },
    explanation: {
      es: "Dos nombres seguidos que se refieren a lo mismo forman una aposición: 我的朋友小王 («mi amigo Xiao Wang»). Los dos son la misma persona.",
      en: "Two nouns in a row that refer to the same thing form an appositive: 我的朋友小王 («my friend Xiao Wang»). Both are the same person.",
    },
    patterns: ["noun 1 + noun 2 (same referent)"],
    errors: [{ es: "No pongas 的 entre los dos: 朋友的小王 cambia el sentido.", en: "Do not put 的 between them: 朋友的小王 changes the meaning." }],
    blank: ["朋友", "先生", "校长"],
    distract: ["同学", "老人"],
    examples: [
      ["我的朋友小王是医生。", "Mi amigo Xiao Wang es médico.", "My friend Xiao Wang is a doctor."],
      ["老师王先生今天不在。", "El profesor, el señor Wang, hoy no está.", "Teacher Mr Wang is not in today."],
      ["我们的校长李老师来了。", "Nuestro director, el profesor Li, ha llegado.", "Our principal, Teacher Li, has arrived."],
    ],
  },
  "g25-3-2.3.1-1": {
    title: { es: "怎样: cómo", en: "怎样: how" },
    explanation: {
      es: "怎样 pregunta cómo es algo o cómo se hace: 这个办法怎样？ Es más formal que 怎么样.",
      en: "怎样 asks what something is like or how it is done: 这个办法怎样？ It is more formal than 怎么样.",
    },
    patterns: ["noun + 怎样？"],
    errors: [{ es: "No lo combines con 吗: 怎样吗 es incorrecto.", en: "Do not pair it with 吗: 怎样吗 is wrong." }],
    blank: "怎样",
    distract: ["怎么", "什么"],
    examples: [
      ["这个办法怎样？", "¿Qué tal esta solución?", "How is this method?"],
      ["你的身体怎样？", "¿Cómo está tu salud?", "How is your health?"],
      ["你觉得这个电影怎样？", "¿Qué te parece esta película?", "What do you think of this film?"],
    ],
  },
  "g25-3-6.1.1-1": {
    title: { es: "怎样 + verbo: ¿de qué modo?", en: "怎样 + verb: in what way?" },
    explanation: {
      es: "怎样 delante de un verbo pregunta por el modo de hacer algo: 你们怎样学习汉语？",
      en: "怎样 before a verb asks how something is done: 你们怎样学习汉语？",
    },
    patterns: ["subject + 怎样 + verb？"],
    errors: [{ es: "怎样 va delante del verbo, no al final.", en: "怎样 goes before the verb, not at the end." }],
    blank: "怎样",
    distract: ["哪儿", "几"],
    examples: [
      ["你们怎样学习汉语？", "¿Cómo estudian chino?", "How do you study Chinese?"],
      ["你怎样去北京？", "¿Cómo vas a Pekín?", "How are you getting to Beijing?"],
      ["他怎样回家？", "¿Cómo vuelve a casa?", "How does he get home?"],
    ],
  },
  "g25-3-2.3.3-1": {
    title: { es: "别的 y 其他: otro", en: "别的 and 其他: other" },
    explanation: {
      es: "别的 y 其他 señalan lo que no es lo ya nombrado: 别的问题, 其他人. 别的suele ir sin nombre: 想看看别的.",
      en: "别的 and 其他 point to what is not already named: 别的问题, 其他人. 别的 often stands alone: 想看看别的.",
    },
    patterns: ["别的 / 其他 + noun"],
    errors: [{ es: "No los uses con números: 其他两个 es poco natural.", en: "Do not use them with numbers: 其他两个 is unnatural." }],
    blank: ["别的", "其他", "别的"],
    distract: ["自己", "别人"],
    examples: [
      ["你还有别的问题吗？", "¿Tienes alguna otra pregunta?", "Do you have any other questions?"],
      ["除了你，其他的人都来了。", "Salvo tú, todos los demás vinieron.", "Everyone else came except you."],
      ["我不喜欢这个，想看看别的。", "No me gusta este; quiero ver otros.", "I do not like this one; I want to see others."],
    ],
  },
  "g25-3-6.2.7-1": {
    title: { es: "Verbo repetido: 说汉语说得很好", en: "Verb repeated: 说汉语说得很好" },
    explanation: {
      es: "Cuando el verbo tiene objeto y además un complemento, se repite el verbo: 说汉语说得很好, 学汉语学了三年.",
      en: "When a verb has an object and also a complement, the verb repeats: 说汉语说得很好, 学汉语学了三年.",
    },
    patterns: ["verb + object + verb + 得 / 了 + complement"],
    errors: [{ es: "No pongas el complemento tras el objeto: 说汉语得很好 es incorrecto.", en: "Do not put the complement after the object: 说汉语得很好 is wrong." }],
    blank: ["说", "学", "打"],
    distract: ["看", "做", "写"],
    examples: [
      ["他说汉语说得很好。", "Habla muy bien chino.", "He speaks Chinese very well."],
      ["我学汉语学了三年。", "Llevo tres años estudiando chino.", "I have studied Chinese for three years."],
      ["她打篮球打得不错。", "Juega bastante bien al baloncesto.", "She plays basketball rather well."],
    ],
  },
  "g25-3-2.3.1-2": {
    title: { es: "Pronombres interrogativos sin preguntar: «cualquiera»", en: "Question words that do not ask: «any»" },
    explanation: {
      es: "谁, 什么 y 哪儿 con 都 o 也 dicen «todo el mundo, todo, en todas partes»: 谁都知道. Si se repite el mismo interrogativo, ambos remiten a lo mismo: 你想吃什么就吃什么.",
      en: "谁, 什么 and 哪儿 with 都 or 也 mean «everyone, anything, anywhere»: 谁都知道. If the same question word repeats, both refer to the same thing: 你想吃什么就吃什么.",
    },
    patterns: ["question word + 都 / 也 + verb", "…什么 + 就 + …什么"],
    errors: [{ es: "No lleva signo de pregunta: no es una pregunta.", en: "No question mark: it is not a question." }],
    blank: ["谁", "什么", "哪儿"],
    distract: ["有", "一"],
    examples: [
      ["谁都知道这件事。", "Todo el mundo sabe esto.", "Everybody knows about this."],
      ["你想吃什么就吃什么。", "Come lo que quieras.", "Eat whatever you like."],
      ["他哪儿都不想去。", "No quiere ir a ninguna parte.", "He does not want to go anywhere."],
    ],
  },
  "g25-3-2.3.1-3": {
    title: { es: "Pronombres interrogativos indefinidos: «algo, alguien»", en: "Indefinite question words: «some»" },
    explanation: {
      es: "谁, 什么 y 哪儿 también pueden significar «alguien, algo, algún sitio» cuando no se pregunta por algo concreto: 我好像在哪儿见过他.",
      en: "谁, 什么 and 哪儿 can also mean «someone, something, somewhere» when nothing specific is being asked: 我好像在哪儿见过他.",
    },
    patterns: ["…哪儿 / 什么 / 谁 …"],
    errors: [{ es: "El tono decide: con 吗 pregunta, sin 吗 suele ser indefinido.", en: "Tone decides: with 吗 it asks, without it it is often indefinite." }],
    blank: ["哪儿", "什么", "谁"],
    distract: ["怎么", "几"],
    examples: [
      ["我好像在哪儿见过他。", "Creo que lo he visto en alguna parte.", "I think I have seen him somewhere."],
      ["你想喝点儿什么？", "¿Quieres tomar algo?", "Would you like something to drink?"],
      ["有谁知道这件事吗？", "¿Alguien sabe esto?", "Does anyone know about this?"],
    ],
  },
  "g25-3-4-4": {
    title: { es: "一……也 / 都 + 不 / 没", en: "一 … 也 / 都 + 不 / 没" },
    explanation: {
      es: "一 + clasificador + 也 o 都 + 不 o 没 niega por completo: 一个字也不会写 («no sabe escribir ni un carácter»).",
      en: "一 + measure word + 也 or 都 + 不 or 没 negates completely: 一个字也不会写 («cannot write a single character»).",
    },
    patterns: ["一 + measure word + noun + 也 / 都 + 不 / 没 + verb"],
    errors: [{ es: "No pongas 很: 很一个字也不会 es incorrecto.", en: "Do not add 很: 很一个字也不会 is wrong." }],
    blank: ["也", "也", "都"],
    distract: ["还", "就"],
    examples: [
      ["他一个字也不会写。", "No sabe escribir ni un carácter.", "He cannot write a single character."],
      ["我一口饭也没吃。", "No comí ni un bocado.", "I did not eat a single mouthful."],
      ["他一天都没休息。", "No descansó ni un día.", "He did not rest a single day."],
    ],
  },
  "g25-3-4-5": {
    title: { es: "一点儿也不: nada en absoluto", en: "一点儿也不: not at all" },
    explanation: {
      es: "一点儿也不 + adjetivo o verbo niega del todo: 我一点儿也不累 («no estoy nada cansado»).",
      en: "一点儿也不 + adjective or verb denies entirely: 我一点儿也不累 («I am not tired at all»).",
    },
    patterns: ["一点儿也不 + adjective / verb"],
    errors: [{ es: "No lo uses con 没: para el pasado, 一点儿也没.", en: "Do not use it with 没: for the past use 一点儿也没." }],
    blank: "也",
    distract: ["还", "就"],
    examples: [
      ["我一点儿也不累。", "No estoy nada cansado.", "I am not tired at all."],
      ["这个菜一点儿也不甜。", "Este plato no es nada dulce.", "This dish is not sweet at all."],
      ["他一点儿也不着急。", "No tiene nada de prisa.", "He is not in a hurry at all."],
    ],
  },
  "g25-3-3.2.2-6": {
    title: { es: "看上去: parece", en: "看上去: seems" },
    explanation: {
      es: "看上去 significa lo mismo que 看起来: describe cómo parece algo a primera vista. 他看上去很年轻.",
      en: "看上去 means the same as 看起来: it describes how something looks at first sight. 他看上去很年轻.",
    },
    patterns: ["subject + 看上去 + adjective"],
    errors: [{ es: "No lo confundas con 看来, que saca una conclusión.", en: "Do not confuse it with 看来, which draws a conclusion." }],
    blank: "上去",
    distract: ["回来", "下去"],
    examples: [
      ["他看上去很年轻。", "Parece muy joven.", "He looks very young."],
      ["这个房子看上去很旧。", "Esta casa parece muy vieja.", "This house looks very old."],
      ["她看上去不太高兴。", "Parece que no está muy contenta.", "She looks not very happy."],
    ],
  },
  "g25-3-2.7.2-1": {
    title: { es: "Conectores: 然后, 可是, 只要", en: "Connectors: 然后, 可是, 只要" },
    explanation: {
      es: "然后 une dos pasos seguidos, 可是 opone dos ideas y 只要 pone una condición suficiente. Los demás conectores (只有, 不但, 而且, 如果, 可) siguen el mismo patrón.",
      en: "然后 joins two steps in sequence, 可是 contrasts two ideas and 只要 gives a sufficient condition. The other connectors (只有, 不但, 而且, 如果, 可) follow the same pattern.",
    },
    patterns: ["A, 然后 + B", "A, 可是 + B", "只要 + A, 就 + B"],
    errors: [{ es: "No repitas dos conectores del mismo tipo: 因为……所以 ya es una pareja.", en: "Do not stack two connectors of one kind: 因为 … 所以 is already a pair." }],
    blank: ["然后", "可是", "只要"],
    distract: ["所以", "因为"],
    examples: [
      ["我先看书，然后睡觉。", "Primero leo y luego duermo.", "I read first, then sleep."],
      ["这个办法好，可是太贵了。", "Esta solución es buena, pero demasiado cara.", "This method is good, but too expensive."],
      ["只要努力，就会有机会。", "Con que te esfuerces, habrá oportunidades.", "As long as you work hard, there will be chances."],
    ],
  },
  "g25-3-2.5.5-1": {
    title: { es: "一边: a la vez", en: "一边: at the same time" },
    explanation: {
      es: "一边 delante de un verbo dice que se hace a la vez que otra cosa: 他一边说，一边笑. Casi siempre aparece dos veces.",
      en: "一边 before a verb says it is done while something else is done: 他一边说，一边笑. It almost always appears twice.",
    },
    patterns: ["一边 + verb 1, 一边 + verb 2"],
    errors: [{ es: "No lo uses con estados: 一边累 es incorrecto.", en: "Do not use it with states: 一边累 is wrong." }],
    blank: "一边",
    distract: ["又", "还"],
    examples: [
      ["他一边说，一边笑。", "Habla mientras ríe.", "He talks while laughing."],
      ["我们一边走，一边看。", "Caminamos mirando.", "We walk and look around."],
      ["孩子一边吃饭，一边看电视。", "El niño come mientras ve la tele.", "The child eats while watching TV."],
    ],
  },
  "g25-3-6.3.8-1": {
    title: { es: "为了……，……", en: "为了 …, …" },
    explanation: {
      es: "为了 + objetivo, + acción dice para qué se hace algo: 为了身体健康，他每天锻炼. El objetivo va primero.",
      en: "为了 + goal, + action says what something is done for: 为了身体健康，他每天锻炼. The goal comes first.",
    },
    patterns: ["为了 + goal, + action"],
    errors: [{ es: "No lo uses para una causa pasada: eso es 因为.", en: "Do not use it for a past cause: that is 因为." }],
    blank: "为了",
    distract: ["因为", "所以"],
    examples: [
      ["为了身体健康，他每天锻炼。", "Por su salud, hace ejercicio todos los días.", "For the sake of his health, he exercises every day."],
      ["为了你，我什么都愿意做。", "Por ti haría lo que fuera.", "For you I am willing to do anything."],
      ["为了不迟到，我早点儿出门。", "Para no llegar tarde, salgo temprano.", "So as not to be late, I leave early."],
    ],
  },
  "g25-3-5.3.2-3": {
    title: { es: "Verbo + 下去 / 下来: continuar", en: "Verb + 下去 / 下来: continuing" },
    explanation: {
      es: "下去 detrás de un verbo dice que la acción continúa hacia el futuro: 说下去, 坚持下去. 下来 la deja fijada desde el pasado.",
      en: "下去 after a verb says the action continues into the future: 说下去, 坚持下去. 下来 fixes it from the past.",
    },
    patterns: ["verb + 下去", "verb + 下来"],
    errors: [{ es: "No lo uses con verbos puntuales: 到下去 es incorrecto.", en: "Do not use it with instant verbs: 到下去 is wrong." }],
    blank: "下去",
    distract: ["起来", "回来"],
    examples: [
      ["请你说下去。", "Continúa, por favor.", "Please go on."],
      ["我想坚持下去。", "Quiero seguir adelante.", "I want to keep going."],
      ["你一定要学下去。", "No dejes de estudiar.", "You must keep on studying."],
    ],
  },
  "g25-3-6.2.3-1": {
    title: { es: "着: acción que acompaña", en: "着: an accompanying action" },
    explanation: {
      es: "Verbo 1 + 着 + verbo 2 dice cómo o en qué estado se hace la segunda acción: 孩子哭着找妈妈 («el niño busca llorando a su mamá»).",
      en: "Verb 1 + 着 + verb 2 says in what way or state the second action is done: 孩子哭着找妈妈 («the child cries as it looks for Mom»).",
    },
    patterns: ["verb 1 + 着 + verb 2"],
    errors: [{ es: "El primer verbo es el modo, no la acción principal.", en: "The first verb is the manner, not the main action." }],
    blank: "着",
    distract: ["了", "过"],
    examples: [
      ["他笑着说话。", "Habla sonriendo.", "He talks with a smile."],
      ["孩子哭着找妈妈。", "El niño busca llorando a su mamá.", "The child cries as it looks for Mom."],
      ["他听着音乐做作业。", "Hace la tarea escuchando música.", "He does his homework listening to music."],
    ],
  },
};

export const units = [
  {
    n: 20, icon: "🔍", themes: ["general", "opinion", "emotion"], title: { es: "Describir y valorar", en: "Describing and judging" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para valorar con suavidad se dice 不怎么样. Para comparar parecidos, 跟……一样. Un verbo o un adjetivo pueden ser el sujeto: 学习很重要.", en: "To judge gently say 不怎么样. To compare likeness use 跟 … 一样. A verb or an adjective can be the subject: 学习很重要." } },
    lessons: [
      { title: { es: "Cosas raras y claras", en: "Odd and clear things" }, words: "奇怪 难看 难听 清楚 认真", point: "g25-3-3.2.2-8",
        extra: [["这个人很奇怪。", "Esta persona es muy extraña.", "This person is very strange."], ["这件衣服很难看。", "Esta ropa es muy fea.", "This clothing is very ugly."], ["这个名字很难听。", "Este nombre suena mal.", "This name sounds bad."], ["我听得很清楚。", "Lo oigo muy claro.", "I can hear it very clearly."], ["他做事很认真。", "Trabaja con mucha seriedad.", "He is very conscientious in his work."]] },
      { title: { es: "Importante y útil", en: "Important and useful" }, words: "重要 主要 有名 有用 不同", writing: "重 主", point: "g25-3-5.1-1", morePoints: ["g25-3-5.1-2"],
        extra: [["这是一个重要的问题。", "Es una pregunta importante.", "This is an important question."], ["主要的菜是鱼和肉。", "Los platos principales son pescado y carne.", "The main dishes are fish and meat."], ["这个人很有名。", "Esta persona es muy famosa.", "This person is very famous."], ["这本书很有用。", "Este libro es muy útil.", "This book is very useful."], ["两个城市不同。", "Las dos ciudades son distintas.", "The two cities are different."]] },
      { title: { es: "Igual y común", en: "Same and common" }, words: "一样 常见 常用 大小 声音", point: "g25-3-6.2.4-2", morePoints: ["g25-3-6.2.4-3"],
        extra: [["这个字很常见。", "Este carácter es muy común.", "This character is very common."], ["这个词很常用。", "Esta palabra se usa mucho.", "This word is very commonly used."], ["房子的大小怎么样？", "¿Qué tamaño tiene la casa?", "How big is the house?"], ["我听到了一个声音。", "Oí un sonido.", "I heard a sound."]] },
      { title: { es: "Vida, sorpresa y rumores", en: "Life, surprise and hearsay" }, words: "生活 突然 好多 听说 相信", writing: "活", point: "g25-3-4-8",
        extra: [["我喜欢这里的生活。", "Me gusta la vida de aquí.", "I like life here."], ["他突然来了。", "Vino de repente.", "He suddenly came."], ["今天好多人。", "Hoy hay muchísima gente.", "There are so many people today."], ["我听说他去中国了。", "Me dijeron que se fue a China.", "I heard he went to China."], ["我相信你。", "Confío en ti.", "I believe you."]] },
    ],
    dialogue: [
      ["A", "这个饭馆怎么样？", "¿Qué tal este restaurante?", "How is this restaurant?"],
      ["B", "不怎么样，菜不新鲜。", "No es gran cosa; la comida no es fresca.", "Not great; the food is not fresh."],
      ["A", "那我们换一个饭馆吧。", "Entonces cambiemos de restaurante.", "Then let's change to another restaurant."],
      ["B", "好，我听说学校旁边有一个新的。", "Bien; me dijeron que junto a la escuela hay uno nuevo.", "OK; I heard there is a new one next to the school."],
    ],
    readings: [
      { topic: "food", emoji: "🔍", title: { zh: "新饭馆", es: "El restaurante nuevo", en: "The new restaurant" }, summary: { es: "Una cena que salió muy distinta de lo que prometían las reseñas.", en: "A dinner that turned out quite different from what reviews promised." },
        sentences: [
          ["前几天我听说学校北门旁边新开了一家饭馆，网上好多人都说它特别有名，还说里面的面条和饺子非常好吃。", "Hace unos días escuché que junto a la puerta norte de la escuela abrió un restaurante nuevo; mucha gente en internet contaba que era muy famoso y sus platos riquísimos.", "A few days ago I heard a new restaurant opened beside the school's north gate; lots of people online said it was famous and delicious."],
          ["周末的时候，我和王兰决定去尝一尝。可是一进门我们就觉得有点奇怪：外面看着挺好看，可是屋子里面声音特别大。", "El fin de semana Wang Lan y yo decidimos ir a probarlo. Pero nada más entrar nos pareció raro: por fuera se veía lindo, mas adentro había muchísimo ruido.", "On the weekend Wang Lan and I decided to try it. Yet as soon as we walked in it felt odd: outside looked nice, while inside was very noisy."],
          ["虽然客人好多，服务员的声音特别大，旁边桌子上说话也很难听，我们看菜单上的字都不清楚。", "Aunque había muchos clientes, los camareros hablaban muy alto y en la mesa de al lado hacían ruido, así que casi ni podíamos leer bien el menú.", "Although there were many guests, the staff spoke very loudly and the next table was noisy, so we couldn't read the menu clearly."],
          ["我们点了两个常用的家常菜和两碗面条，等了差不多半个小时菜才拿过来。大小盘子里的菜看着就有点难看，吃起来也不新鲜。", "Pedimos dos platos caseros comunes y dos tazones de fideos; tardaron casi media hora en servir. Los platos grandes y chicos no tenían buena pinta ni sabor fresco.", "We ordered two common home-style dishes and two bowls of noodles, waiting almost half an hour. Even the portions looked unappealing and tasted stale."],
          ["朋友尝了一口笑着说：“这跟我上次在街角吃的一样，真不怎么样，网上的话真不能都相信。”", "Mi amiga probó un bocado y dijo sonriendo: «Esto sabe igual que lo de la esquina la otra vez, no merece la pena; no hay que creer todo lo de internet».", "My friend took a bite and smiled: 'This is the same as last time on the corner—not great; you really shouldn't believe everything online.'"],
          ["我突然想起妈妈在家里做的菜，虽然简单，但是又干净又好吃，对生活和健康才是最重要的。", "De repente me acordé de la comida casera de mi mamá: aunque sencilla, siempre está limpia y rica, que es lo más importante para la salud y la vida.", "I suddenly remembered Mom's home cooking—though simple, always clean and delicious, which matters most for daily life and health."],
          ["回家以后我们决定认真学做几个不同的好菜。有这样一个有用的办法，比去哪里找有名的饭馆更好！", "Al volver a casa decidimos aprender en serio a cocinar varios platos distintos. Tener una opción tan útil importa mucho más que buscar restaurantes famosos.", "Back home we decided to seriously learn to cook several different dishes. Having such a useful approach beats chasing famous restaurants!"]
        ],
        question: { prompt: "为什么“我”和朋友觉得那家新饭馆不怎么样？", choices: ["屋子里声音大而且菜不新鲜", "菜太少而且离学校太远", "服务员不让看菜单"], answer: 0 } },
      { topic: "daily", emoji: "🎧", title: { zh: "不同的城市生活", es: "Diferentes estilos de vida en la ciudad", en: "Different ways of city life" }, summary: { es: "Un diálogo comparando la vida tranquila con el ritmo de una gran ciudad.", en: "A dialogue comparing quiet living with the pace of a big city." },
        sentences: [
          ["王兰：李明，我听说你上个月去上海参加比赛了，你在那边的生活怎么样？和咱们这个小城市一样吗？", "Wang Lan: Li Ming, escuché que el mes pasado fuiste a Shanghái a una competición; ¿cómo fue la vida allá? ¿Es igual que en nuestra ciudad pequeña?", "Wang Lan: Li Ming, I heard you went to Shanghai last month for a match; what was life like there? Is it the same as in our small city?"],
          ["李明：很不同！上海真是个有名的大城市，马路上的声音从早到晚一直很大，地铁站里的人也好多，跟这里安静的生活很不一样。", "Li Ming: ¡Muy distinta! Shanghái es una gran ciudad muy famosa: el ruido de la calle suena fuerte de la mañana a la noche y en el metro hay muchísima gente, muy diferente de la vida tranquila de aquí.", "Li Ming: Very different! Shanghai is a famous big city; street sounds are loud from morning to night and subway stations are packed, unlike our quiet life here."],
          ["王兰：真的吗？我想大城市主要就是高楼多、商店多，没想到声音和生活也会变化这么多！", "Wang Lan: ¿De verdad? Pensaba que en las grandes ciudades solo había más edificios altos y tiendas; no imaginé que el sonido y la vida diaria cambiaran tanto.", "Wang Lan: Really? I thought big cities mainly just had tall buildings and more shops; I didn't expect the noise and daily life to change so much!"],
          ["李明：是啊，不过大城市也有好多有用的地方：比如图书馆和体育馆都很大，坐高铁去外地也方便，看书、听晚会的机会也特别多。", "Li Ming: Sí, aunque una gran ciudad también tiene cosas muy útiles: bibliotecas y polideportivos enormes, trenes rápidos muy prácticos para viajar y muchísimas oportunidades para leer y asistir a galas.", "Li Ming: Yes, though big cities also have useful perks: huge libraries and sports halls, convenient high-speed trains for going out of town, and tons of chances to read and attend galas."],
          ["王兰：所以好多年轻人都喜欢去大城市锻炼自己！对了，你在那儿买的电子词典声音好不好听，常用词清楚不清楚？", "Wang Lan: ¡Por eso a tantos jóvenes les gusta ir a ciudades grandes a formarse! Por cierto, ese diccionario electrónico que compraste allá, ¿suena bien y explica claro las palabras comunes?", "Wang Lan: That's why so many young people love moving to big cities! By the way, does the electronic dictionary you bought there sound pleasant and explain common words clearly?"],
          ["李明：特别清楚！我每天用它认真听课文，声音很好听，相信不出几个月我的汉语就能提高很多，最重要的是每天认真学习。", "Li Ming: ¡Clarísimo! Lo uso cada día con atención para escuchar los textos; suena muy bien y creo que en pocos meses mejoraré mucho mi chino, porque lo más importante es estudiar con seriedad.", "Li Ming: Super clear! I use it carefully every day to listen to the lessons; it sounds pleasant and I believe within months my Chinese will improve a lot, since studying seriously matters most."]
        ],
        question: { prompt: "李明认为在上海买了什么最有用的学习东西？", choices: ["声音清楚的电子词典", "一本很大的历史书", "一个很大的新电脑"], answer: 0 } },
    ],
  },
  {
    n: 21, icon: "💡", themes: ["general", "opinion", "people"], title: { es: "Parecer, creer y preguntar", en: "Seeming, believing and asking" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "以为 se usa para una creencia que resultó falsa: 我以为他不来了. 怎样 es la forma formal de «cómo». 别的 y 其他 señalan «otro».", en: "以为 is used for a belief that turned out false: 我以为他不来了. 怎样 is the formal «how». 别的 and 其他 mean «other»." } },
    lessons: [
      { title: { es: "Parecer y creer", en: "Seeming and believing" }, words: "像 信 以为 遇到 关注", point: "g25-3-3.1.1-1",
        extra: [["他像他爸爸。", "Se parece a su papá.", "He looks like his father."], ["我收到了一封信。", "Recibí una carta.", "I received a letter."], ["我以为他不来了。", "Pensé que no vendría.", "I thought he was not coming."], ["我在路上遇到了老师。", "Me encontré con el profesor por el camino.", "I ran into my teacher on the way."], ["我很关注这件事。", "Sigo este asunto con interés.", "I am following this matter closely."]] },
      { title: { es: "Cómo y otro", en: "How and other" }, words: "怎样 怎么办 别的 其他 坚持", point: "g25-3-2.3.1-1", morePoints: ["g25-3-6.1.1-1", "g25-3-2.3.3-1"],
        extra: [["这件事怎么办？", "¿Qué hacemos con este asunto?", "What shall we do about this?"], ["他坚持每天锻炼。", "Insiste en hacer ejercicio todos los días.", "He insists on exercising every day."], ["你想吃别的吗？", "¿Quieres comer otra cosa?", "Would you like to eat something else?"], ["其他的我不知道。", "Lo demás no lo sé.", "I do not know the rest."]] },
      { title: { es: "Separar y repetir el verbo", en: "Separating and repeating the verb" }, words: "分开 家 头 只", point: "g25-3-6.2.7-1",
        extra: [["他们分开了。", "Se separaron.", "They have split up."], ["这家商店很大。", "Esta tienda es muy grande.", "This shop is very big."], ["我是头一个来的。", "Fui el primero en llegar.", "I was the first to arrive."], ["路上有三只鸟。", "En el camino hay tres pájaros.", "There are three birds on the road.", { prefer: { 只: "zhi1" } }]] },
    ],
    dialogue: [
      ["A", "你以为他来了吗？", "¿Pensabas que había venido?", "Did you think he had come?"],
      ["B", "我以为他不来了。", "Pensé que no vendría.", "I thought he was not coming."],
      ["A", "他刚才在路口遇到我。", "Me encontré con él hace un momento en el cruce.", "I ran into him just now at the intersection."],
      ["B", "看来他坚持来了。", "Parece que insistió en venir.", "It seems he insisted on coming."],
    ],
    readings: [
      { topic: "daily", emoji: "💡", title: { zh: "一封信", es: "Una carta", en: "A letter" }, summary: { es: "Una carta de un amigo que vive en otra ciudad.", en: "A letter from a friend living in another city." },
        sentences: [
          ["今天放学回到家，妈妈告诉我桌子上有一封信，打开一看，是好朋友李明从南方写来的。", "Hoy al volver de clases mi mamá me dijo que había una carta sobre la mesa; al abrirla vi que era de mi buen amigo Li Ming desde el sur.", "Today getting home from school Mom told me there was a letter on the table; opening it, I saw it was from my good friend Li Ming in the south."],
          ["我今年一直特别忙，好久没有收到他的信，心里还以为他早就把我们这里的朋友忘了。", "Este año estuve muy ocupado y hacía mucho que no recibía carta suya; por dentro llegué a pensar que ya se había olvidado de sus amigos de aquí.", "I had been super busy this year and hadn't gotten a letter from him in ages, so inside I thought he had already forgotten his friends here."],
          ["没想到他这封长信里写得很清楚：其实他一点也没忘，只是一年前和家人分开，一个人去外地工作和学习。", "Qué sorpresa ver en su carta larga todo tan claro: en realidad no olvidó nada, solo se separó de su familia hace un año para trabajar y estudiar fuera.", "To my surprise, his long letter explained clearly: actually he hadn't forgotten anything—he simply parted from his family a year ago to study and work out of town."],
          ["信里说，他刚到那个城市的时候遇到过好多难题，对那儿的路边小商店都不太了解，真不知道该怎么办。", "Cuenta que al llegar a esa ciudad enfrentó bastantes dificultades; ni las tienditas de la calle conocía bien y no sabía qué hacer.", "He wrote that upon arriving in that city he ran into many challenges—unfamiliar even with the street shops, unsure what to do."],
          ["还好他是一个能坚持的人，不懂的地方就马上问别人，每天下班还像以前一样坚持跑一跑、锻炼身体。", "Por suerte es alguien perseverante: lo que no entendía lo preguntaba enseguida y después del trabajo continuaba saliendo a correr y ejercitarse como antes.", "Luckily he sticks with things: whenever unsure he asked others, and after work he kept jogging and exercising just like before."],
          ["他还说自己特别关注我，想知道我现在怎样准备汉语比赛，平时有没有读别的有意思的电子书。", "También dice que está muy atento a cómo estoy y quiere saber cómo preparo el concurso de chino y si leo otros libros electrónicos interesantes.", "He added that he closely follows how I am doing and wants to know how I prepare for the Chinese contest and what other interesting e-books I read."],
          ["信的最后，他写着其他的话等新年放假回来见面再聊。我看完信高兴极了，决定今天晚上就先给他打个电话，再发两张我们学校的新照片。", "Al final escribió que lo demás lo charlamos cuando vuelva por las fiestas de Año Nuevo. Me alegré muchísimo y decidí llamarlo esta misma noche y mandarle dos fotos de la escuela.", "At the end he wrote we can talk about the rest when he visits over New Year. I was thrilled reading it and decided to call him tonight and send school photos."]
        ],
        question: { prompt: "李明写信想知道什么事情？", choices: ["“我”怎样准备汉语比赛", "南方夏天的天气冷不冷", "图书馆二楼什么时候关门"], answer: 0 } },
    ],
  },
  {
    n: 22, icon: "🧠", themes: ["general", "opinion", "emotion"], title: { es: "Estructuras para hablar con naturalidad", en: "Patterns for natural speech" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Esta unidad no trae palabras nuevas: reúne estructuras que hacen el chino más natural, como los interrogativos que no preguntan (谁都知道), las negaciones fuertes (一点儿也不) y los verbos que acompañan (笑着说).", en: "This unit has no new words: it gathers patterns that make Chinese sound natural, such as question words that do not ask (谁都知道), strong negations (一点儿也不) and accompanying verbs (笑着说)." } },
    lessons: [
      { title: { es: "Interrogativos que no preguntan", en: "Question words that do not ask" }, words: "", point: "g25-3-2.3.1-2", morePoints: ["g25-3-2.3.1-3"],
        extra: [["谁都喜欢他。", "A todos les cae bien.", "Everybody likes him."], ["我什么都不想吃。", "No quiero comer nada.", "I do not want to eat anything."], ["你想去哪儿就去哪儿。", "Ve adonde quieras.", "Go wherever you like."]] },
      { title: { es: "Negaciones fuertes", en: "Strong negations" }, words: "", point: "g25-3-4-4", morePoints: ["g25-3-4-5", "g25-3-3.2.2-6"],
        extra: [["我一个人也不认识。", "No conozco a nadie.", "I do not know a single person."], ["今天一点儿也不冷。", "Hoy no hace nada de frío.", "It is not cold at all today."], ["这家商店看上去很大。", "Esta tienda parece muy grande.", "This shop looks very big."]] },
      { title: { es: "Conectores y finalidad", en: "Connectors and purpose" }, words: "", point: "g25-3-2.7.2-1", morePoints: ["g25-3-2.5.5-1", "g25-3-6.3.8-1"],
        extra: [["我先吃饭，然后去学校。", "Primero como y luego voy a la escuela.", "I eat first, then go to school."], ["他一边走，一边看书。", "Camina mientras lee.", "He walks while reading."], ["为了学好汉语，他去了中国。", "Para aprender bien chino se fue a China.", "To learn Chinese well, he went to China."]] },
      { title: { es: "Continuar y acompañar", en: "Continuing and accompanying" }, words: "", point: "g25-3-5.3.2-3", morePoints: ["g25-3-6.2.3-1"],
        extra: [["别怕，你说下去。", "No temas, sigue hablando.", "Don't be afraid; go on."], ["他坐着看书。", "Lee sentado.", "He reads sitting down."], ["她笑着走进教室。", "Entra sonriendo al aula.", "She walks into the classroom smiling."]] },
    ],
    dialogue: [
      ["A", "你今天去哪儿？", "¿Adónde vas hoy?", "Where are you going today?"],
      ["B", "我哪儿都不去，在家休息。", "No voy a ninguna parte; me quedo descansando.", "I am not going anywhere; I will rest at home."],
      ["A", "一点儿也不想出门吗？", "¿No tienes ganas de salir en absoluto?", "You do not feel like going out at all?"],
      ["B", "对，为了身体，我要好好睡觉。", "No; por mi salud voy a dormir bien.", "No; for the sake of my health I will have a good sleep."],
    ],
    readings: [
      { topic: "daily", emoji: "🧠", title: { zh: "休息的一天", es: "Un día de descanso", en: "A day of rest" }, summary: { es: "Un domingo tranquilo en casa leyendo, descansando y reflexionando.", en: "A peaceful Sunday at home reading, resting, and reflecting." },
        sentences: [
          ["星期天外面刮着大风，我哪儿都没去，决定开心地在家里休息一天。", "El domingo soplaba mucho viento afuera, así que no fui a ninguna parte y decidí descansar feliz un día en casa.", "On Sunday a strong wind blew outside, so I went nowhere and decided to rest happily at home all day."],
          ["平时工作日天天要早起去学校，为了把身体养好，今天早上我一直睡到九点半才慢慢起床。", "Los días laborables toca madrugar para ir a la escuela, así que para cuidar la salud hoy dormí hasta las nueve y media antes de levantarme sin apuro.", "On workdays I wake up early for school, so to take care of my health today I slept until nine-thirty before slowly getting up."],
          ["谁都知道天天学习不休息可不行，所以今天我什么作业也没多想，手机也放得远远的。", "Todo el mundo sabe que estudiar sin descansar no sirve, así que hoy no pensé en tareas y dejé el celular lejos.", "Everyone knows studying non-stop without resting does not work, so today I set homework aside and kept my phone far away."],
          ["吃完早饭，屋子里一点儿也不冷，太阳很好，花园和屋子看起来安静极了。", "Después de desayunar la casa no estaba nada fría; hacía buen sol y el jardín y la habitación se veían muy tranquilos.", "After breakfast the room was not cold at all; the sun was lovely and the garden and room looked super peaceful."],
          ["我喝了一杯热茶，坐在沙发上看着外面的小鸟，一边听着好听的音乐，一边打开了一本故事书。", "Tomé una taza de té caliente, me senté en el sofá mirando los pájaros afuera y abrí un libro de cuentos mientras escuchaba música bonita.", "I drank a hot cup of tea, sat on the sofa watching birds outside, and opened a storybook while listening to lovely music."],
          ["书里讲了一个很有意思的故事：一个年轻人每天坚持写十个字，几年以后终于写出了有名的书。", "El libro contaba una historia muy interesante: un joven redactaba diez caracteres cada día y, años después, terminó escribiendo un libro famoso.", "The book told an interesting story: a young person kept writing ten characters every day, and years later finally wrote a famous book."],
          ["读完书，她笑着说的话给了我很大帮助：看上去很简单的事，其实也要一天一天做下去才能做好。", "Al terminar el libro sentí que sus palabras sonrientes me ayudaron mucho: lo que parece sencillo en realidad exige constancia día tras día para lograrlo bien.", "Finishing the book, her smiling words helped me a lot: things that look simple actually call for keeping at it day by day."],
          ["下午我喝完水果饮料，休息了一会儿，明天起我又能开心地学下去！", "Por la tarde tomé una bebida de frutas y descansé un rato; ¡desde mañana podré seguir estudiando con alegría!", "In the afternoon I had a fruit drink and rested a bit; starting tomorrow I will keep studying happily!"]
        ],
        question: { prompt: "“我”星期天为什么没有出门？", choices: ["为了好好在家里休息一天", "因为外面下大雪不能走路", "因为要在家写十页数学作业"], answer: 0 } },
    ],
  },
];
