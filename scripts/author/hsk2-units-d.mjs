/** HSK 2, units 9-11 (see hsk2-units.mjs for the shape). Every line is [hanzi, Spanish, English]. */

export const points = {
  "g25-2-5.4.2-2": {
    title: { es: "Verbo + 进 / 出 / 回 / 上 / 下 / 过", en: "Verb + 进 / 出 / 回 / 上 / 下 / 过" },
    explanation: {
      es: "Estas palabras detrás del verbo marcan hacia dónde va el movimiento: 走进教室 (entrar andando), 拿出本子 (sacar), 走回家 (volver andando).",
      en: "After a verb these words show where the movement goes: 走进教室 (walk into), 拿出本子 (take out), 走回家 (walk back home).",
    },
    patterns: ["verb + 进 / 出 / 回 / 上 / 下 / 过 + place"],
    errors: [{ es: "El lugar va al final: 走教室进 es incorrecto.", en: "The place goes last: 走教室进 is wrong." }],
    blank: ["进", "出", "回"],
    distract: ["上", "下", "过"],
    examples: [
      ["他走进教室。", "Entra andando al aula.", "He walks into the classroom."],
      ["请你拿出本子。", "Saca el cuaderno, por favor.", "Please take out your notebook."],
      ["我们走回家。", "Volvemos a casa andando.", "We walk back home."],
    ],
  },
  "g25-2-3.1.1-1": {
    title: { es: "Frase verbo + complemento", en: "Verb + complement phrase" },
    explanation: {
      es: "Un verbo con un complemento de resultado o de dirección forma una frase que admite objeto: 打开门, 看完这本书, 跑进教室.",
      en: "A verb with a result or direction complement forms a phrase that can take an object: 打开门, 看完这本书, 跑进教室.",
    },
    patterns: ["verb + complement + object"],
    errors: [{ es: "El objeto va después del complemento: 打门开 es incorrecto.", en: "The object follows the complement: 打门开 is wrong." }],
    blank: ["进", "完", "打开"],
    distract: ["出", "回", "打"],
    examples: [
      ["他跑进了教室。", "Entró corriendo al aula.", "He ran into the classroom."],
      ["我看完了这本书。", "Terminé este libro.", "I have finished reading this book."],
      ["她打开了门。", "Abrió la puerta.", "She opened the door."],
    ],
  },
  "g25-2-5.4.2-3": {
    title: { es: "Direcciones compuestas: 出来, 回去, 过来……", en: "Compound directions: 出来, 回去, 过来 …" },
    explanation: {
      es: "Un verbo de movimiento + 来 o 去 dice a dónde va. 来 se acerca a quien habla y 去 se aleja: 出来, 进去, 过来, 回去, 上来, 下去.",
      en: "A movement verb + 来 or 去 says where it goes. 来 comes toward the speaker and 去 goes away: 出来, 进去, 过来, 回去, 上来, 下去.",
    },
    patterns: ["verb + 出 / 进 / 过 / 回 / 上 / 下 + 来 / 去"],
    errors: [{ es: "Elige 来 o 去 según quién habla: desde dentro, 进来; desde fuera, 进去.", en: "Choose 来 or 去 by the speaker: from inside, 进来; from outside, 进去." }],
    blank: ["出来", "回来", "过来"],
    distract: ["回去", "进去", "过去", "出去"],
    examples: [
      ["我在教室外面等你，你快出来吧。", "Te espero fuera del aula; sal ya.", "I am waiting outside the classroom; come out."],
      ["妈妈出门了，晚上回来。", "Mi mamá salió y vuelve por la noche.", "Mom went out and will come back in the evening."],
      ["你过来，我给你看一个东西。", "Ven, te enseño una cosa.", "Come over, I will show you something."],
    ],
  },
  "g25-2-6.3.2-1": {
    title: { es: "Alcanzar un punto: 到", en: "Reaching a point: 到" },
    explanation: {
      es: "Verbo + 到 dice hasta dónde o hasta cuándo llega la acción, o que se logró: 走到学校, 睡到十点, 看到你.",
      en: "Verb + 到 says how far or until when the action reaches, or that it was achieved: 走到学校, 睡到十点, 看到你.",
    },
    patterns: ["verb + 到 + place / time / thing"],
    errors: [{ es: "No olvides 到: 走学校 no marca el destino.", en: "Do not drop 到: 走学校 does not mark the goal." }],
    blank: "到",
    distract: ["在", "给"],
    examples: [
      ["我们走到学校了。", "Ya llegamos a la escuela andando.", "We have walked to the school."],
      ["他昨天睡到十点。", "Ayer durmió hasta las diez.", "He slept until ten yesterday."],
      ["我看到你了。", "Te vi.", "I saw you."],
    ],
  },
  "g25-2-2.1.1-1": {
    title: { es: "Izquierda y derecha: 左, 右", en: "Left and right: 左, 右" },
    explanation: {
      es: "左 y 右 nombran los lados: 左手, 右手. Con 边 o con 往 marcan el lugar o la dirección: 左边, 往右走.",
      en: "左 and 右 name the sides: 左手, 右手. With 边 or 往 they mark the place or direction: 左边, 往右走.",
    },
    patterns: ["左 / 右 + noun", "往 + 左 / 右 + verb"],
    errors: [{ es: "No los uses solos como lugar: di 左边, no 在左.", en: "Do not use them alone as a place: say 左边, not 在左." }],
    blank: ["左", "左边", "右"],
    distract: ["上", "下", "上面", "下面"],
    examples: [
      ["我的左手很疼。", "Me duele mucho la mano izquierda.", "My left hand hurts a lot."],
      ["他在我的左边，她在我的右边。", "Él está a mi izquierda y ella a mi derecha.", "He is on my left and she is on my right."],
      ["请往右走。", "Gire a la derecha, por favor.", "Please go right."],
    ],
  },
  "g25-2-1.1-1": {
    title: { es: "面: lado", en: "面: side" },
    explanation: {
      es: "面 forma lugares con otra palabra: 上面, 后面, 里面, 外面. Dicen dónde está algo respecto a otra cosa.",
      en: "面 builds place words with another character: 上面, 后面, 里面, 外面. They say where something is in relation to something else.",
    },
    patterns: ["place + 的 + 上面 / 后面 / 里面"],
    errors: [{ es: "Pon el lugar de referencia delante: 上面桌子 es incorrecto.", en: "Put the reference first: 上面桌子 is wrong." }],
    blank: ["上面", "后面", "里面"],
    distract: ["下面", "前面", "外面"],
    examples: [
      ["桌子的上面有一本书。", "Encima de la mesa hay un libro.", "There is a book on top of the table."],
      ["我家的后面有一个商店。", "Detrás de mi casa hay una tienda.", "There is a shop behind my home."],
      ["教室里面有很多学生。", "Dentro del aula hay muchos estudiantes.", "There are many students inside the classroom."],
    ],
  },
  "g25-2-6.2.1-1": {
    title: { es: "Preguntas de elección con 还是", en: "Choice questions with 还是" },
    explanation: {
      es: "还是 une dos opciones y pide elegir una: 你喝茶还是喝咖啡？ No lleva 吗.",
      en: "还是 joins two options and asks which: 你喝茶还是喝咖啡？ It takes no 吗.",
    },
    patterns: ["A 还是 B?"],
    errors: [{ es: "No añadas 吗: 你喝茶还是咖啡吗 es incorrecto.", en: "Do not add 吗: 你喝茶还是咖啡吗 is wrong." }],
    blank: "还是",
    examples: [
      ["你喝茶还是喝咖啡？", "¿Tomas té o café?", "Do you want tea or coffee?"],
      ["你去学校还是去商店？", "¿Vas a la escuela o a la tienda?", "Are you going to school or to the shop?"],
      ["他是老师还是学生？", "¿Es profesor o estudiante?", "Is he a teacher or a student?"],
    ],
  },
  "g25-2-6.2.2-1": {
    title: { es: "Órdenes negativas con 别", en: "Negative commands with 别" },
    explanation: {
      es: "别 + verbo pide no hacer algo. Se puede añadir 请 o 了 para suavizar: 请别在这儿吃饭, 别忘了书包.",
      en: "别 + verb asks someone not to do something. Add 请 or 了 to soften: 请别在这儿吃饭, 别忘了书包.",
    },
    patterns: ["别 + verb (+ 了)", "请 + 别 + verb"],
    errors: [{ es: "No uses 不 para órdenes: 不说话 no es una orden.", en: "Do not use 不 for commands: 不说话 is not a command." }],
    blank: "别",
    distract: ["不", "没"],
    examples: [
      ["别说话，老师来了。", "No hablen, viene el profesor.", "Don't talk, the teacher is coming."],
      ["别忘了你的书包。", "No olvides tu mochila.", "Don't forget your school bag."],
      ["请别在这儿吃饭。", "Por favor, no coma aquí.", "Please don't eat here."],
    ],
  },

  "g25-2-2.3.1-1": {
    title: { es: "为什么: ¿por qué?", en: "为什么: why?" },
    explanation: {
      es: "为什么 pregunta la razón y va delante del verbo: 你为什么不去？ La respuesta suele empezar con 因为.",
      en: "为什么 asks for the reason and goes before the verb: 你为什么不去？ The answer usually starts with 因为.",
    },
    patterns: ["subject + 为什么 + verb", "为什么 + subject + verb"],
    errors: [{ es: "No lo pongas al final: 你不去为什么 es incorrecto.", en: "Do not put it last: 你不去为什么 is wrong." }],
    blank: "为什么",
    examples: [
      ["你为什么不去？", "¿Por qué no vas?", "Why aren't you going?"],
      ["你为什么今天不上班？", "¿Por qué no trabajas hoy?", "Why are you not at work today?"],
      ["你为什么学汉语？", "¿Por qué estudias chino?", "Why do you study Chinese?"],
    ],
  },
  "g25-2-2.8.4-1": {
    title: { es: "因为: a causa de", en: "因为: because of" },
    explanation: {
      es: "因为 introduce la causa: puede ir con un nombre (因为这件事情) o con una oración (因为下雨). Ocupa el primer lugar de la frase o va tras el resultado.",
      en: "因为 introduces the cause: it can take a noun (因为这件事情) or a clause (因为下雨). It opens the sentence or follows the result.",
    },
    patterns: ["因为 + cause, result", "result, 因为 + cause"],
    errors: [{ es: "No lo pongas entre el sujeto y el verbo sin pausa: 我因为累没去suena raro.", en: "Avoid slotting it between subject and verb without a pause: 我因为累没去 sounds odd." }],
    blank: "因为",
    examples: [
      ["因为下雨，我没去学校。", "No fui a la escuela porque llovió.", "I did not go to school because of the rain."],
      ["因为这件事情，他很高兴。", "Por este asunto está muy contento.", "He is very happy because of this matter."],
      ["我没去，因为我很累。", "No fui porque estaba muy cansado.", "I did not go because I was very tired."],
    ],
  },
  "g25-2-6.4.3-1": {
    title: { es: "因为……，所以……", en: "因为 …, 所以 …" },
    explanation: {
      es: "因为 da la causa y 所以 da el resultado: 因为太冷，所以我不出去. En chino van juntos.",
      en: "因为 gives the cause and 所以 the result: 因为太冷，所以我不出去. In Chinese they go together.",
    },
    patterns: ["因为 + cause, 所以 + result"],
    errors: [{ es: "Puedes omitir uno de los dos, pero lo más natural es usar ambos.", en: "You may drop one of the two, but using both is most natural." }],
    blank: ["所以", "所以", "所以"],
    distract: ["也", "就", "都"],
    examples: [
      ["因为太冷，所以我不出去。", "Como hace mucho frío, no salgo.", "Because it is too cold, I do not go out."],
      ["因为他很忙，所以不能来。", "Como está ocupado, no puede venir.", "Because he is busy, he cannot come."],
      ["因为我喜欢汉语，所以每天学习。", "Como me gusta el chino, estudio todos los días.", "Because I like Chinese, I study every day."],
    ],
  },
  "g25-2-2.9.2-1": {
    title: { es: "Conectores: 但是, 那, 虽然……", en: "Connectors: 但是, 那, 虽然 …" },
    explanation: {
      es: "但 y 但是 oponen dos ideas, 那 saca una conclusión («entonces») y 虽然 concede algo: 我想去，但是没有时间.",
      en: "但 and 但是 contrast two ideas, 那 draws a conclusion («then») and 虽然 concedes a point: 我想去，但是没有时间.",
    },
    patterns: ["A, 但是 + B", "那 + suggestion", "虽然 + A"],
    errors: [{ es: "Después de 但是 va otra oración completa.", en: "After 但是 comes another full clause." }],
    blank: ["但是", "那", "虽然"],
    distract: ["所以", "因为", "但"],
    examples: [
      ["我想去，但是没有时间。", "Quiero ir, pero no tengo tiempo.", "I want to go, but I have no time."],
      ["今天很冷，那我们在家吧。", "Hace mucho frío; entonces quedémonos en casa.", "It is very cold, so let's stay home."],
      ["虽然很累，但是很高兴。", "Aunque estoy cansado, estoy contento.", "Although I am tired, I am happy."],
    ],
  },
  "g25-2-6.4.2-1": {
    title: { es: "虽然……，但是……", en: "虽然 …, 但是 …" },
    explanation: {
      es: "虽然 concede un hecho y 但是 añade lo contrario: 虽然很冷，但是我想出去. Siempre van en pareja.",
      en: "虽然 concedes a fact and 但是 adds the opposite: 虽然很冷，但是我想出去. They go as a pair.",
    },
    patterns: ["虽然 + A, 但是 + B"],
    errors: [{ es: "No uses 所以 con 虽然: 虽然……所以…… es incorrecto.", en: "Do not use 所以 with 虽然: 虽然 … 所以 … is wrong." }],
    blank: ["虽然", "但是", "虽然"],
    distract: ["所以", "因为"],
    examples: [
      ["虽然天气很冷，但是我想出去。", "Aunque hace frío, quiero salir.", "Although it is cold, I want to go out."],
      ["虽然他很忙，但是还来了。", "Aunque está ocupado, vino igual.", "Although he is busy, he still came."],
      ["虽然这个题很多，但是我做完了。", "Aunque hay muchas preguntas, las terminé.", "Although there are many questions, I finished them."],
    ],
  },
  "g25-2-2.8.3-3": {
    title: { es: "跟: con", en: "跟: with" },
    explanation: {
      es: "跟 + persona + verbo dice con quién se hace algo: 我跟朋友一起去. Va antes del verbo.",
      en: "跟 + person + verb says with whom something is done: 我跟朋友一起去. It goes before the verb.",
    },
    patterns: ["跟 + person + (一起) + verb"],
    errors: [{ es: "No lo pongas después del verbo: 去跟朋友 cambia el orden.", en: "Do not put it after the verb: 去跟朋友 is out of order." }],
    blank: "跟",
    distract: ["和", "给"],
    examples: [
      ["我跟朋友一起去。", "Voy con mi amigo.", "I go together with my friend."],
      ["他跟老师说汉语。", "Habla chino con el profesor.", "He speaks Chinese with the teacher."],
      ["你跟我来。", "Ven conmigo.", "Come with me."],
    ],
  },
  "g25-2-2.9.1-1": {
    title: { es: "跟 como «y»", en: "跟 as «and»" },
    explanation: {
      es: "跟 también une dos nombres, igual que 和: 我跟他都是学生. Es más habitual al hablar.",
      en: "跟 also joins two nouns, like 和: 我跟他都是学生. It is more common in speech.",
    },
    patterns: ["A 跟 B + 都 + predicate"],
    errors: [{ es: "No unas verbos con 跟: 吃跟喝 es incorrecto.", en: "Do not join verbs with 跟: 吃跟喝 is wrong." }],
    blank: "跟",
    distract: ["和", "也"],
    examples: [
      ["我跟他都是学生。", "Él y yo somos estudiantes.", "He and I are both students."],
      ["爸爸跟妈妈都很忙。", "Papá y mamá están muy ocupados.", "Dad and Mom are both very busy."],
      ["桌子上有书跟笔。", "En la mesa hay libros y lápices.", "On the table there are books and pens."],
    ],
  },
  "g25-2-2.10.1-1": {
    title: { es: "得 y 地", en: "得 and 地" },
    explanation: {
      es: "地 va detrás de un adjetivo y delante del verbo, como adverbio: 慢慢地走. 得 va detrás del verbo y lleva el resultado: 说得很慢.",
      en: "地 follows an adjective and comes before a verb, like an adverb: 慢慢地走. 得 follows the verb and carries the result: 说得很慢.",
    },
    patterns: ["adjective + 地 + verb", "verb + 得 + adjective"],
    errors: [{ es: "No cambies 地 y 得: 慢慢得走 es incorrecto.", en: "Do not swap 地 and 得: 慢慢得走 is wrong." }],
    blank: ["地", "地", "得"],
    distract: ["的", "得", "地"],
    examples: [
      ["他慢慢地走进教室。", "Entra al aula despacito.", "He walks slowly into the classroom."],
      ["她高兴地说：你好！", "Dice contenta: ¡hola!", "She says happily: hello!"],
      ["他说得很慢。", "Habla muy despacio.", "He speaks very slowly."],
    ],
  },
  "g25-2-2.10.3-1": {
    title: { es: "Partículas: 呢, 吧, 的, 啊", en: "Particles: 呢, 吧, 的, 啊" },
    explanation: {
      es: "呢 devuelve la pregunta (你呢？), 吧 suaviza una sugerencia (我们走吧), 的 cierra la frase para afirmar un hecho y 啊 añade ánimo o énfasis.",
      en: "呢 bounces a question back (你呢？), 吧 softens a suggestion (我们走吧), 的 closes a sentence to assert a fact and 啊 adds warmth or emphasis.",
    },
    patterns: ["… + 呢？", "… + 吧", "… + 啊"],
    errors: [{ es: "No mezcles 吗 con 呢 en la misma pregunta.", en: "Do not mix 吗 and 呢 in the same question." }],
    blank: ["呢", "吧", "啊"],
    distract: ["吗", "的", "呢"],
    examples: [
      ["我喜欢汉语，你呢？", "Me gusta el chino, ¿y a ti?", "I like Chinese, and you?"],
      ["我们回家吧。", "Volvamos a casa.", "Let's go home."],
      ["今天天气真好啊！", "¡Qué buen tiempo hace hoy!", "The weather is so nice today!"],
    ],
  },
  "g25-2-7.1.1-1": {
    title: { es: "Verbo + 着: un estado que continúa", en: "Verb + 着: a lasting state" },
    explanation: {
      es: "着 detrás de un verbo dice que el estado resultante sigue: 门开着 (la puerta está abierta), 手里拿着书 (lleva un libro en la mano).",
      en: "着 after a verb says the resulting state continues: 门开着 (the door is open), 手里拿着书 (holding a book in the hand).",
    },
    patterns: ["verb + 着"],
    errors: [{ es: "No uses 了 para un estado continuo: 门开了 dice que se abrió.", en: "Do not use 了 for a lasting state: 门开了 says it opened." }],
    blank: "着",
    distract: ["了", "过"],
    examples: [
      ["门开着。", "La puerta está abierta.", "The door is open."],
      ["他手里拿着一本书。", "Lleva un libro en la mano.", "He is holding a book in his hand."],
      ["电视开着，没有人看。", "El televisor está encendido y nadie lo ve.", "The TV is on and nobody is watching."],
    ],
  },
  "g25-2-7.1.1-2": {
    title: { es: "Verbo + 着: una acción que dura", en: "Verb + 着: an ongoing action" },
    explanation: {
      es: "着 también muestra cómo se hace otra acción: 笑着说 (decir sonriendo), 站着等 (esperar de pie). El primer verbo es el modo.",
      en: "着 also shows how another action is done: 笑着说 (say with a smile), 站着等 (wait standing). The first verb is the manner.",
    },
    patterns: ["verb 1 + 着 + verb 2"],
    errors: [{ es: "El modo va primero: 说着笑 cambia el sentido.", en: "The manner comes first: 说着笑 changes the meaning." }],
    blank: "着",
    distract: ["了", "过"],
    examples: [
      ["老师笑着说：请坐。", "El profesor dice sonriendo: siéntense.", "The teacher says with a smile: please sit."],
      ["他站着等你。", "Te espera de pie.", "He is waiting for you standing up."],
      ["我们走着去学校吧。", "Vayamos a la escuela andando.", "Let's walk to school."],
    ],
  },
  "g25-2-6.3.3-1": {
    title: { es: "Lugar + verbo + 着 + nombre", en: "Place + verb + 着 + noun" },
    explanation: {
      es: "Para describir qué hay en un lugar: lugar + verbo + 着 + cantidad + nombre: 门口站着一个人.",
      en: "To describe what is in a place: place + verb + 着 + number + noun: 门口站着一个人.",
    },
    patterns: ["place + verb + 着 + number + noun"],
    errors: [{ es: "El lugar va primero: 站着一个人门口 es incorrecto.", en: "The place comes first: 站着一个人门口 is wrong." }],
    blank: "着",
    distract: ["了", "过"],
    examples: [
      ["门口站着一个人。", "En la puerta hay una persona de pie.", "A person is standing at the door."],
      ["床上坐着一个小孩儿。", "En la cama hay un niño sentado.", "A child is sitting on the bed."],
      ["手上拿着一块手表。", "En la mano lleva un reloj.", "He is holding a watch in his hand."],
    ],
  },
  "g25-2-2.10.2-2": {
    title: { es: "着 en órdenes", en: "着 in commands" },
    explanation: {
      es: "En órdenes, 着 pide mantener un estado: 你拿着, 你听着. Suena directo y se usa con amigos y niños.",
      en: "In commands, 着 asks you to keep a state: 你拿着, 你听着. It sounds direct and is used with friends and children.",
    },
    patterns: ["verb + 着 (command)"],
    errors: [{ es: "Con 请 suena más amable: 请拿着.", en: "With 请 it sounds more polite: 请拿着." }],
    blank: "着",
    distract: ["了", "过"],
    examples: [
      ["别站着，请坐。", "No te quedes de pie; siéntate.", "Don't stand; please sit."],
      ["你拿着这本书。", "Lleva este libro.", "Hold on to this book."],
      ["你听着，别说话。", "Escucha y no hables.", "Listen and don't talk."],
    ],
  },

  "g25-2-6.3.4-2": {
    title: { es: "比 + diferencia", en: "比 + difference" },
    explanation: {
      es: "A比B + adjetivo + cantidad o grado dice cuánta diferencia hay: 大两岁, 贵十块, 冷一点儿.",
      en: "A比B + adjective + amount or degree says how big the gap is: 大两岁, 贵十块, 冷一点儿.",
    },
    patterns: ["A + 比 + B + adjective + amount"],
    errors: [{ es: "No pongas 很: 他比我很大两岁 es incorrecto.", en: "Do not add 很: 他比我很大两岁 is wrong." }],
    blank: "比",
    distract: ["和", "跟"],
    examples: [
      ["他比我大两岁。", "Me lleva dos años.", "He is two years older than I am."],
      ["这件比那件贵十块。", "Esta prenda cuesta diez yuanes más que aquella.", "This piece is ten yuan more expensive than that one."],
      ["今天比昨天冷一点儿。", "Hoy hace un poco más frío que ayer.", "Today is a little colder than yesterday."],
    ],
  },
  "g25-2-6.3.4-3": {
    title: { es: "有 y 没有 para comparar", en: "有 and 没有 for comparing" },
    explanation: {
      es: "A没有B（那么）+ adjetivo dice que A no llega a B. A有B这么 + adjetivo dice que A iguala a B.",
      en: "A没有B（那么）+ adjective says A does not reach B. A有B这么 + adjective says A matches B.",
    },
    patterns: ["A + 没有 + B + (那么) + adjective", "A + 有 + B + 这么 + adjective"],
    errors: [{ es: "No uses 不比 para decir «menos que»: 没有 es lo normal.", en: "Do not use 不比 for «less than»: 没有 is the usual way." }],
    blank: ["没有", "有", "没有"],
    distract: ["不", "也", "都"],
    examples: [
      ["我没有他那么高。", "No soy tan alto como él.", "I am not as tall as he is."],
      ["我哥哥有我这么高。", "Mi hermano es tan alto como yo.", "My older brother is as tall as I am."],
      ["今天没有昨天那么热。", "Hoy no hace tanto calor como ayer.", "Today is not as hot as yesterday."],
    ],
  },
  "g25-2-6.3.4-4": {
    title: { es: "Comparar acciones: 比 + verbo + 得", en: "Comparing actions: 比 + verb + 得" },
    explanation: {
      es: "Para comparar cómo se hace algo: A比B + verbo + 得 + adjetivo, o A + verbo + 得 + 比 + B + adjetivo.",
      en: "To compare how something is done: A比B + verb + 得 + adjective, or A + verb + 得 + 比 + B + adjective.",
    },
    patterns: ["A + 比 + B + verb + 得 + adjective", "A + verb + 得 + 比 + B + adjective"],
    errors: [{ es: "No olvides 得: 他比我跑快 es incorrecto.", en: "Do not drop 得: 他比我跑快 is wrong." }],
    blank: ["比", "比", "比"],
    distract: ["和", "跟"],
    examples: [
      ["他比我跑得快。", "Corre más rápido que yo.", "He runs faster than I do."],
      ["我哥哥游得比我好。", "Mi hermano nada mejor que yo.", "My older brother swims better than I do."],
      ["她说汉语说得比我好。", "Habla chino mejor que yo.", "She speaks Chinese better than I do."],
    ],
  },
  "g25-2-2.8.3-2": {
    title: { es: "比 como preposición", en: "比 as a preposition" },
    explanation: {
      es: "比 + nombre va delante del adjetivo y marca con qué se compara: 她比我高. El adjetivo queda solo, sin 很.",
      en: "比 + noun comes before the adjective and marks what is compared: 她比我高. The adjective stands alone, with no 很.",
    },
    patterns: ["A + 比 + B + adjective"],
    errors: [{ es: "No uses 很 con 比: 她比我很高 es incorrecto.", en: "Do not use 很 with 比: 她比我很高 is wrong." }],
    blank: "比",
    distract: ["和", "给"],
    examples: [
      ["她比我高。", "Es más alta que yo.", "She is taller than I am."],
      ["弟弟比哥哥忙。", "El hermano menor está más ocupado que el mayor.", "The younger brother is busier than the older one."],
      ["商场比商店大。", "El centro comercial es más grande que la tienda.", "The mall is bigger than the shop."],
    ],
  },
  "g25-2-2.6.2-1": {
    title: { es: "次: veces", en: "次: times" },
    explanation: {
      es: "次 cuenta las veces que ocurre una acción y va detrás del verbo: 去过一次, 再说一次.",
      en: "次 counts how often an action happens and goes after the verb: 去过一次, 再说一次.",
    },
    patterns: ["verb + number + 次"],
    errors: [{ es: "Después del verbo, no antes: 一次去 cambia el sentido.", en: "After the verb, not before: 一次去 changes the meaning." }],
    blank: "次",
    distract: ["个", "本"],
    examples: [
      ["我去过一次北京。", "He estado una vez en Pekín.", "I have been to Beijing once."],
      ["请你再说一次。", "Dilo una vez más, por favor.", "Please say it once more."],
      ["他看了三次这个电影。", "Vio esta película tres veces.", "He watched this film three times."],
    ],
  },
  "g25-2-8.1-3": {
    title: { es: "Número + 多 + clasificador", en: "Number + 多 + measure word" },
    explanation: {
      es: "Con un número redondo (十, 二十, 三十), 多 antes del clasificador dice «y algo más»: 二十多个人.",
      en: "After a round number (十, 二十, 三十), 多 before the measure word means «and a bit more»: 二十多个人.",
    },
    patterns: ["round number + 多 + measure word"],
    errors: [{ es: "No lo uses con 一, 二, 三 sueltos: 三多个 es incorrecto.", en: "Do not use it after plain 一, 二, 三: 三多个 is wrong." }],
    blank: "多",
    distract: ["少", "大"],
    examples: [
      ["教室里有二十多个学生。", "En el aula hay veinte y pico estudiantes.", "There are over twenty students in the classroom."],
      ["我买了三十多本书。", "Compré más de treinta libros.", "I bought over thirty books."],
      ["他三十多岁。", "Tiene treinta y pico años.", "He is in his thirties."],
    ],
  },
  "g25-2-8.1-4": {
    title: { es: "Número + clasificador + 多", en: "Number + measure word + 多" },
    explanation: {
      es: "Con una unidad que se puede dividir (小时, 年, 块), 多 después del clasificador dice «y una parte más»: 两个多小时.",
      en: "With a unit that can be split (小时, 年, 块), 多 after the measure word means «and a part more»: 两个多小时.",
    },
    patterns: ["number + measure word + 多"],
    errors: [{ es: "Pon 多 detrás del clasificador: 两多个小时 es incorrecto.", en: "Put 多 after the measure word: 两多个小时 is wrong." }],
    blank: "多",
    distract: ["少", "大"],
    examples: [
      ["我等了两个多小时。", "Esperé más de dos horas.", "I waited for over two hours."],
      ["他在北京住了三年多。", "Vivió más de tres años en Pekín.", "He lived in Beijing for over three years."],
      ["我花了十块多。", "Gasté algo más de diez yuanes.", "I spent a little over ten yuan."],
    ],
  },
  "g25-2-2.7.7-1": {
    title: { es: "都, 就 y 还是 como adverbios", en: "都, 就 and 还是 as adverbs" },
    explanation: {
      es: "就 puede significar «solamente»: 我就一个哥哥. 还是 significa «todavía»: 他还是不懂. 都 puede significar «incluso»: 他都没吃饭.",
      en: "就 can mean «only»: 我就一个哥哥. 还是 means «still»: 他还是不懂. 都 can mean «even»: 他都没吃饭.",
    },
    patterns: ["就 + number", "还是 + verb", "都 + 没 + verb"],
    errors: [{ es: "No los confundas con las preguntas de 还是.", en: "Do not confuse them with the 还是 questions." }],
    blank: ["就", "还是", "都"],
    distract: ["也", "很"],
    examples: [
      ["我就一个哥哥。", "Solo tengo un hermano.", "I have only one older brother."],
      ["他还是不懂。", "Todavía no entiende.", "He still does not understand."],
      ["他今天都没吃饭。", "Hoy ni siquiera comió.", "He did not even eat today."],
    ],
  },
  "g25-2-2.10.2-1": {
    title: { es: "过 como acción terminada", en: "过 for a finished action" },
    explanation: {
      es: "Verbo + 过 también dice que la acción ya terminó: 我吃过饭了, y se usa para preguntar «¿ya...?»: 你喝过茶吗？",
      en: "Verb + 过 also says the action is finished: 我吃过饭了, and it asks «have you …?»: 你喝过茶吗？",
    },
    patterns: ["verb + 过 (+ object) (+ 了)"],
    errors: [{ es: "Para negar usa 没: 我没吃过饭, no 我不吃过饭.", en: "Negate with 没: 我没吃过饭, not 我不吃过饭." }],
    blank: "过",
    distract: ["了", "着"],
    examples: [
      ["我吃过饭了。", "Ya comí.", "I have already eaten."],
      ["他看过这本书。", "Ya leyó este libro.", "He has read this book."],
      ["你喝过茶吗？", "¿Has tomado té?", "Have you had tea?"],
    ],
  },
  "g25-2-3.1.2-2": {
    title: { es: "Verbos en cadena", en: "Verbs in a chain" },
    explanation: {
      es: "Dos verbos seguidos con el mismo sujeto dicen el medio y el fin: 去商店买东西, 坐火车去北京. El orden es el de las acciones.",
      en: "Two verbs in a row with the same subject give the means and the purpose: 去商店买东西, 坐火车去北京. The order is the order of events.",
    },
    patterns: ["subject + verb 1 + object + verb 2 + object"],
    errors: [{ es: "No cambies el orden: 买东西去商店 dice otra cosa.", en: "Do not swap them: 买东西去商店 says something else." }],
    blank: ["买", "坐", "去"],
    distract: ["吃", "看", "喝"],
    examples: [
      ["我去商店买东西。", "Voy a la tienda a comprar cosas.", "I go to the shop to buy things."],
      ["他坐火车去北京。", "Va a Pekín en tren.", "He goes to Beijing by train."],
      ["我们打车去机场。", "Vamos al aeropuerto en taxi.", "We take a taxi to the airport."],
    ],
  },
  "g25-2-3.1.2-3": {
    title: { es: "Frase con dos sujetos: 请 / 让", en: "Pivot phrase: 请 / 让" },
    explanation: {
      es: "En 请, 让 y 叫 la persona del medio es objeto del primero y sujeto del segundo: 老师请我们吃饭.",
      en: "In 请, 让 and 叫 the middle person is the object of the first verb and the subject of the second: 老师请我们吃饭.",
    },
    patterns: ["subject + 请 / 让 + person + verb"],
    errors: [{ es: "No repitas a la persona: 老师请我们我们吃饭 es incorrecto.", en: "Do not repeat the person: 老师请我们我们吃饭 is wrong." }],
    blank: ["请", "让", "请"],
    distract: ["叫", "给"],
    examples: [
      ["老师请我们吃饭。", "El profesor nos invita a comer.", "The teacher invites us to a meal."],
      ["妈妈让我去买肉。", "Mi mamá me manda a comprar carne.", "Mom sends me to buy meat."],
      ["我请朋友喝咖啡。", "Invito a mi amigo a tomar un café.", "I treat my friend to a coffee."],
    ],
  },
};

export const supportWords = {
  留: { numbered: "liu2", pinyin: "liú", es: "quedarse; dejar", en: "to stay; to leave behind" },
};

export const units = [
  {
    n: 9, icon: "🧭", themes: ["city", "travel", "tech", "general"], title: { es: "Moverse y orientarse", en: "Moving around" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "来 y 去 dependen de quién habla: si estás dentro y pides que entren, dices 进来; si estás fuera y vas hacia dentro, 进去.", en: "来 and 去 depend on the speaker: if you are inside and ask someone to enter, say 进来; if you are outside and heading in, 进去." } },
    lessons: [
      { title: { es: "Entrar y salir", en: "Going in and out" }, words: "出 进 回来 回去", point: "g25-2-5.4.2-2", morePoints: ["g25-2-3.1.1-1"],
        extra: [["老师进教室了。", "El profesor entró al aula.", "The teacher went into the classroom."], ["我想回去。", "Quiero volver.", "I want to go back."], ["他明天回来。", "Vuelve mañana.", "He is coming back tomorrow."], ["请出去。", "Salga, por favor.", "Please go out."]] },
      { title: { es: "Acercarse y alejarse", en: "Coming and going" }, words: "出来 进去 过来 过去", point: "g25-2-5.4.2-3", morePoints: ["g25-2-6.3.2-1"],
        extra: [["你快出来！", "¡Sal ya!", "Come out now!"], ["我们进去吧。", "Entremos.", "Let's go in."], ["请你过来一下。", "Ven un momento, por favor.", "Please come over for a moment."], ["我想过去看看。", "Quiero ir a echar un vistazo.", "I want to go over and take a look."]] },
      { title: { es: "Arriba, abajo y lados", en: "Up, down and sides" }, words: "上来 上去 下来 下去 面", point: "g25-2-2.1.1-1", morePoints: ["g25-2-1.1-1"],
        extra: [["你下来吃饭吧。", "Baja a comer.", "Come down and eat."], ["你上去看看。", "Sube a ver.", "Go up and have a look."], ["我们下去吧，外面很热。", "Bajemos; afuera hace calor.", "Let's go down; it is hot outside."], ["他下楼了。", "Bajó las escaleras.", "He went downstairs."]] },
      { title: { es: "Restaurantes y la red", en: "Restaurants and the web" }, words: "饭馆 上网 网上", point: "g25-2-6.2.1-1", morePoints: ["g25-2-6.2.2-1"],
        extra: [["我们去饭馆吃饭吧。", "Vamos a comer a un restaurante.", "Let's go to a restaurant to eat."], ["他经常上网。", "Se conecta a internet con frecuencia.", "He is often online."], ["网上有很多电影。", "En internet hay muchas películas.", "There are many films online."], ["那个饭馆的鱼很好吃。", "El pescado de ese restaurante está muy rico.", "The fish at that restaurant is delicious."]] },
    ],
    dialogue: [
      ["A", "你在哪儿？", "¿Dónde estás?", "Where are you?"],
      ["B", "我在饭馆外面，你快过来吧。", "Estoy fuera del restaurante; ven ya.", "I am outside the restaurant; come over."],
      ["A", "好，我现在就过去。你在左边还是右边？", "Bien, voy ahora mismo. ¿Estás a la izquierda o a la derecha?", "OK, I am coming. Are you on the left or the right?"],
      ["B", "我在右边，你进去就看见我了。", "Estoy a la derecha y me verás en cuanto entres.", "I am on the right; you will see me as soon as you go in."],
    ],
    reading: { topic: "daily", emoji: "🧭", title: { zh: "去饭馆", es: "Al restaurante", en: "Going to a restaurant" }, summary: { es: "Una comida con amigos.", en: "A meal with friends." },
      sentences: [["今天我和朋友去饭馆吃饭。", "Hoy voy con mi amigo a comer a un restaurante.", "Today my friend and I go to a restaurant to eat."], ["饭馆在商店的后面，我们走进去了。", "El restaurante está detrás de la tienda y entramos.", "The restaurant is behind the shop and we walk in."], ["里面的人很多，我们走出来了。", "Dentro había mucha gente y salimos.", "There are many people inside, so we walk back out."], ["我们在外面等了一会儿。", "Esperamos fuera un rato.", "We wait outside for a while."], ["朋友说：别等了，我们回去吧。", "Mi amigo dice: no esperemos más, volvamos.", "My friend says: don't wait, let's go back."], ["我们回去吃了米饭，也在网上看了电影。", "Volvimos a casa, comimos arroz y también vimos una película en internet.", "We went back, ate rice and also watched a film online."], ["我们都很高兴。", "Todos estamos contentos.", "We're all happy."]] },
  },
  {
    n: 10, icon: "🌦️", themes: ["general", "weather", "emotion", "plans"], title: { es: "Razones y contrastes", en: "Reasons and contrasts" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para dar una razón se usan pares: 因为……所以……. Para un contraste, 虽然……但是……. En chino ambas partes se dicen, aunque en español omitamos una.", en: "Reasons come in pairs: 因为 … 所以 …. Contrast uses 虽然 … 但是 …. Chinese says both halves, even where English would drop one." } },
    lessons: [
      { title: { es: "Por qué", en: "Why" }, words: "为什么 因为 所以", point: "g25-2-2.3.1-1", morePoints: ["g25-2-2.8.4-1", "g25-2-6.4.3-1"],
        extra: [["你为什么没来？", "¿Por qué no viniste?", "Why didn't you come?"], ["因为我很忙。", "Porque estaba ocupado.", "Because I was busy."], ["所以我今天不去。", "Por eso hoy no voy.", "So I am not going today."]] },
      { title: { es: "Aunque y pero", en: "Although and but" }, words: "但 但是 虽然 那", point: "g25-2-2.9.2-1", morePoints: ["g25-2-6.4.2-1"],
        extra: [["我很累，但是很高兴。", "Estoy cansado, pero contento.", "I am tired, but happy."], ["虽然他很高，但是跑得不快。", "Aunque es alto, no corre rápido.", "Although he is tall, he does not run fast."], ["这个很贵，但我想买。", "Esto es caro, pero lo quiero comprar.", "This is expensive, but I want to buy it."]] },
      { title: { es: "Con, de modo y partículas", en: "With, manner and particles" }, words: "跟 地 啊", point: "g25-2-2.8.3-3", morePoints: ["g25-2-2.9.1-1", "g25-2-2.10.1-1", "g25-2-2.10.3-1"],
        extra: [["我想跟你说话。", "Quiero hablar contigo.", "I want to talk with you."], ["他高兴地笑了。", "Se rio contento.", "He laughed happily."], ["你好啊！", "¡Hola!", "Hello there!"]] },
      { title: { es: "El tiempo y lo que dura", en: "Weather and lasting states" }, words: "着 鸟 晴 阴 花#2", point: "g25-2-7.1.1-1", morePoints: ["g25-2-7.1.1-2", "g25-2-6.3.3-1", "g25-2-2.10.2-2"],
        extra: [["今天晴，不冷。", "Hoy está despejado y no hace frío.", "It is clear today and not cold."], ["今天天阴，可能下雨。", "Hoy está nublado y quizá llueva.", "It is overcast today and might rain."], ["我喜欢鸟。", "Me gustan los pájaros.", "I like birds."], ["这些花很漂亮。", "Estas flores son muy bonitas.", "These flowers are very pretty."]] },
    ],
    dialogue: [
      ["A", "你为什么没去学校？", "¿Por qué no fuiste a la escuela?", "Why didn't you go to school?"],
      ["B", "因为我头疼，所以在家休息。", "Porque me dolía la cabeza y me quedé descansando.", "Because my head hurt, so I rested at home."],
      ["A", "现在好了吗？", "¿Ya estás mejor?", "Are you better now?"],
      ["B", "好多了，虽然还有点儿累，但是我想明天去。", "Mucho mejor; aunque sigo algo cansado, quiero ir mañana.", "Much better; although I am still a bit tired, I want to go tomorrow."],
    ],
    reading: { topic: "daily", emoji: "🌦️", title: { zh: "在家的一天", es: "Un día en casa", en: "A day at home" }, summary: { es: "Un día de descanso.", en: "A day of rest." },
      sentences: [["今天天阴，可能下雨。", "Hoy está nublado y quizá llueva.", "It is overcast today and might rain."], ["我没去学校，因为我不太舒服。", "No fui a la escuela porque no me sentía bien.", "I did not go to school because I did not feel well."], ["妈妈跟我说：别出去，在家休息吧。", "Mi mamá me dijo: no salgas, descansa en casa.", "Mom told me: don't go out, rest at home."], ["我就在床上坐着看书。", "Me quedé sentado en la cama leyendo.", "I just sat on the bed reading."], ["虽然头还有点儿疼，但是我很高兴。", "Aunque aún me duele un poco la cabeza, estoy contento.", "Although my head still hurts a little, I am happy."], ["因为今天可以休息，所以我看了两本书。", "Como hoy puedo descansar, leí dos libros.", "Because I can rest today, I read two books."], ["下午天晴了，门口有鸟在叫。", "Por la tarde se despejó y había un pájaro cantando en la puerta.", "In the afternoon the sky cleared and a bird was singing at the door."], ["我慢慢地走到门口看鸟。", "Fui despacito hasta la puerta a mirar al pájaro.", "I slowly walked to the door to look at the bird."]] },
  },
  {
    n: 11, icon: "⚖️", themes: ["general", "sport", "shopping"], title: { es: "Comparar y combinar", en: "Comparing and combining" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para comparar no se usa 很: 他比我高, no 他比我很高. Para decir «no tan…» se usa 没有: 我没有他那么高.", en: "Do not use 很 when comparing: 他比我高, not 他比我很高. To say «not as … as» use 没有: 我没有他那么高." } },
    lessons: [
      { title: { es: "Más y menos", en: "More and less" }, words: "多", point: "g25-2-6.3.4-2", morePoints: ["g25-2-6.3.4-3"],
        extra: [["他比我高。", "Es más alto que yo.", "He is taller than I am."], ["你哥哥多高？", "¿Qué altura tiene tu hermano?", "How tall is your older brother?"], ["这个比那个便宜。", "Este es más barato que aquel.", "This one is cheaper than that one."], ["我家没有学校那么大。", "Mi casa no es tan grande como la escuela.", "My home is not as big as the school."]] },
      { title: { es: "Quién lo hace mejor", en: "Who does it better" }, words: "给", point: "g25-2-6.3.4-4", morePoints: ["g25-2-2.8.3-2"],
        extra: [["我游得没有他快。", "Nado más despacio que él.", "I do not swim as fast as he does."], ["他说得很好。", "Habla muy bien.", "He speaks very well."], ["她画得比我好。", "Dibuja mejor que yo.", "She draws better than I do."], ["我给朋友打电话。", "Llamo por teléfono a mi amigo.", "I phone my friend."]] },
      { title: { es: "Veces y cantidades", en: "Times and amounts" }, words: "好", point: "g25-2-2.6.2-1", morePoints: ["g25-2-8.1-3", "g25-2-8.1-4"],
        extra: [["我每个星期去两次。", "Voy dos veces por semana.", "I go twice a week."], ["这本书我看了两次。", "Leí este libro dos veces.", "I have read this book twice."], ["他有十多个朋友。", "Tiene más de diez amigos.", "He has over ten friends."], ["商店里好多人。", "En la tienda hay muchísima gente.", "There are so many people in the shop."]] },
      { title: { es: "Combinar frases", en: "Combining phrases" }, words: "", support: "留", point: "g25-2-2.7.7-1", morePoints: ["g25-2-2.10.2-1", "g25-2-3.1.2-2", "g25-2-3.1.2-3"],
        extra: [["我还是想去。", "Todavía quiero ir.", "I still want to go."], ["他喝过咖啡了。", "Ya tomó café.", "He has already had coffee."], ["妈妈请我吃饭。", "Mi mamá me invita a comer.", "Mom treats me to a meal."], ["我想留在北京。", "Quiero quedarme en Pekín.", "I want to stay in Beijing."]] },
    ],
    dialogue: [
      ["A", "你的哥哥比你大几岁？", "¿Cuántos años te lleva tu hermano?", "How many years older than you is your brother?"],
      ["B", "他比我大两岁。", "Me lleva dos años.", "He is two years older than I am."],
      ["A", "他高吗？", "¿Es alto?", "Is he tall?"],
      ["B", "他没有我这么高，但是跑得比我快。", "No es tan alto como yo, pero corre más rápido.", "He is not as tall as I am, but he runs faster than I do."],
    ],
    reading: { topic: "daily", emoji: "⚖️", title: { zh: "我和哥哥", es: "Mi hermano y yo", en: "My brother and me" }, summary: { es: "Dos hermanos y el deporte.", en: "Two brothers and sport." },
      sentences: [["我有一个哥哥，他比我大两岁。", "Tengo un hermano mayor que me lleva dos años.", "I have an older brother who is two years older."], ["他没有我这么高，但是跑得比我快。", "No es tan alto como yo, pero corre más rápido.", "He is not as tall as I am, but he runs faster."], ["我们都喜欢运动，每个星期去三次。", "A los dos nos gusta el deporte y vamos tres veces por semana.", "We both like sports and go three times a week."], ["我们打篮球打了两个多小时。", "Jugamos al baloncesto más de dos horas.", "We played basketball for over two hours."], ["他还是打得比我好。", "Él sigue jugando mejor que yo.", "He still plays better than I do."], ["打完球，我们去饭馆吃饭。", "Al terminar el partido, vamos a comer a un restaurante.", "After the game, we go to a restaurant to eat."], ["他请我喝咖啡，我也请他吃了一条鱼。", "Él me invita a un café y yo lo invito a un pescado.", "He treats me to a coffee and I treat him to a fish."]] },
  },
];
