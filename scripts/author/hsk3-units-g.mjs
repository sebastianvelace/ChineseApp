/** HSK 3, units 18-19 (see hsk3-units-a.mjs for the shape). Every line is [hanzi, Spanish, English]. */

export const points = {
  "g25-3-2.6.4-1": {
    title: { es: "Las preposiciones 把 y 被", en: "The prepositions 把 and 被" },
    explanation: {
      es: "把 saca el objeto delante del verbo para decir qué se hace con él: 请把书带来. 被 marca la pasiva: 书被他借走了 («el libro se lo llevó prestado él»).",
      en: "把 moves the object before the verb to say what is done to it: 请把书带来. 被 marks the passive: 书被他借走了 («the book was borrowed by him»).",
    },
    patterns: ["subject + 把 + object + verb + other", "object + 被 + (agent) + verb + other"],
    errors: [{ es: "Con 把 y 被 el verbo no va solo: añade un complemento o 了.", en: "With 把 and 被 the verb is not bare: add a complement or 了." }],
    blank: ["把", "被", "被"],
    distract: ["给", "在"],
    examples: [
      ["请把书带来。", "Trae el libro, por favor.", "Please bring the book."],
      ["我的书被他借走了。", "Mi libro se lo llevó prestado él.", "My book was borrowed by him."],
      ["自行车被朋友骑走了。", "Mi amigo se llevó la bicicleta.", "The bike was ridden off by a friend."],
    ],
  },
  "g25-3-6.2.1-2": {
    title: { es: "把 + objeto 1 + verbo (+ 给) + objeto 2", en: "把 + object 1 + verb (+ 给) + object 2" },
    explanation: {
      es: "Para dar algo a alguien: 把 + lo que se da + verbo + 给 + quien lo recibe: 我把书借给他了.",
      en: "To give something to someone: 把 + thing given + verb + 给 + receiver: 我把书借给他了.",
    },
    patterns: ["subject + 把 + thing + verb + 给 + person"],
    errors: [{ es: "No olvides 给 delante de quien recibe.", en: "Do not drop 给 before the receiver." }],
    blank: "给",
    distract: ["到", "在"],
    examples: [
      ["我把书借给他了。", "Le presté el libro.", "I lent him the book."],
      ["他把礼物送给我。", "Me regaló el obsequio.", "He gave me the gift."],
      ["请把名单发给我。", "Envíame la lista, por favor.", "Please send me the list."],
    ],
  },
  "g25-3-6.2.1-3": {
    title: { es: "把 + objeto + verbo + complemento", en: "把 + object + verb + complement" },
    explanation: {
      es: "Con 把 el verbo suele llevar un complemento de resultado, de dirección o de estado: 把作业做完, 把门打开, 把屋子打扫得很干净.",
      en: "With 把 the verb usually takes a result, direction or state complement: 把作业做完, 把门打开, 把屋子打扫得很干净.",
    },
    patterns: ["把 + object + verb + result / direction / state complement"],
    errors: [{ es: "No dejes el verbo desnudo: 把作业做 está incompleto.", en: "Do not leave the verb bare: 把作业做 is incomplete." }],
    blank: "把",
    distract: ["被", "给"],
    examples: [
      ["请把作业做完。", "Termina la tarea, por favor.", "Please finish the homework."],
      ["他把门打开了。", "Abrió la puerta.", "He opened the door."],
      ["我把屋子打扫得很干净。", "Dejé la habitación muy limpia.", "I cleaned the room until it was spotless."],
    ],
  },
  "g25-3-6.2.2-1": {
    title: { es: "Pasiva con agente: 被 + persona", en: "Passive with agent: 被 + person" },
    explanation: {
      es: "Sujeto + 被 + quien actúa + verbo + otro elemento: 我的手机被他拿走了. Se usa sobre todo cuando le ocurre algo a alguien.",
      en: "Subject + 被 + the doer + verb + other element: 我的手机被他拿走了. It is mostly used when something happens to someone.",
    },
    patterns: ["object + 被 + agent + verb + other"],
    errors: [{ es: "Después del verbo hace falta algo: 被他拿 está incompleto.", en: "Something must follow the verb: 被他拿 is incomplete." }],
    blank: "被",
    distract: ["把", "在"],
    examples: [
      ["我的手机被他拿走了。", "Él se llevó mi celular.", "My phone was taken by him."],
      ["我的蛋糕被弟弟吃完了。", "Mi hermano se comió mi pastel.", "My cake was finished off by my younger brother."],
      ["他的钱被人拿走了。", "Alguien se llevó su dinero.", "His money was taken by someone."],
    ],
  },
  "g25-3-6.2.2-2": {
    title: { es: "Pasiva sin agente: 被 + verbo", en: "Passive without agent: 被 + verb" },
    explanation: {
      es: "Cuando no importa o no se sabe quién actúa, 被 va directamente delante del verbo: 书被借走了, 门被关上了.",
      en: "When the doer does not matter or is unknown, 被 goes straight before the verb: 书被借走了, 门被关上了.",
    },
    patterns: ["object + 被 + verb + other"],
    errors: [{ es: "El verbo necesita un complemento o 了.", en: "The verb needs a complement or 了." }],
    blank: "被",
    distract: ["把", "在"],
    examples: [
      ["书被借走了。", "Se llevaron prestado el libro.", "The book has been borrowed."],
      ["我的蛋糕被吃完了。", "Se acabaron mi pastel.", "My cake has been eaten up."],
      ["门被关上了。", "La puerta fue cerrada.", "The door has been shut."],
    ],
  },
  "g25-3-4-9": {
    title: { es: "该……了: ya es hora", en: "该 … 了: it is time to" },
    explanation: {
      es: "该 + verbo + 了 dice que ha llegado el momento de hacer algo: 该吃饭了, 我们该走了.",
      en: "该 + verb + 了 says it is time to do something: 该吃饭了, 我们该走了.",
    },
    patterns: ["该 + verb + 了"],
    errors: [{ es: "Sin 了 significa «debería»: 该吃饭 es un consejo, no la hora.", en: "Without 了 it means «should»: 该吃饭 is advice, not the time." }],
    blank: "该",
    distract: ["把", "被"],
    examples: [
      ["该吃饭了。", "Ya es hora de comer.", "It is time to eat."],
      ["你该睡觉了。", "Ya es hora de que te acuestes.", "It is time for you to go to bed."],
      ["时间到了，我们该走了。", "Llegó la hora; tenemos que irnos.", "Time is up; we should go now."],
    ],
  },
  "g25-3-2.2.1-1": {
    title: { es: "Verbos modales: 需要, 应该, 愿意, 得", en: "Modal verbs: 需要, 应该, 愿意, 得" },
    explanation: {
      es: "需要 es «necesitar», 应该 «deber (por lógica o norma)», 愿意 «estar dispuesto» y 得 (děi) «tener que». Todos van delante del verbo.",
      en: "需要 is «to need», 应该 «should (by logic or norm)», 愿意 «to be willing» and 得 (děi) «to have to». All go before the verb.",
    },
    patterns: ["需要 / 应该 / 愿意 / 得 + verb"],
    errors: [{ es: "得 (děi) no se niega con 不: usa 不用.", en: "得 (děi) is not negated with 不: use 不用." }],
    blank: ["需要", "应该", "得"],
    distract: ["已经", "可能"],
    examples: [
      ["你需要休息。", "Necesitas descansar.", "You need to rest."],
      ["我们应该早点儿睡觉。", "Deberíamos acostarnos temprano.", "We should go to bed early."],
      ["我得去学校了。", "Tengo que ir a la escuela.", "I have to go to school now.", { prefer: { 得: "dei3" } }],
    ],
  },
  "g25-3-5.3.2-1": {
    title: { es: "Verbo + 出 / 起 / 下: resultado", en: "Verb + 出 / 起 / 下: result" },
    explanation: {
      es: "出, 起 y 下 detrás de un verbo dan un sentido de resultado: 看出 (notar), 想起 (recordar), 记下 (anotar).",
      en: "出, 起 and 下 after a verb give a result meaning: 看出 (make out), 想起 (recall), 记下 (note down).",
    },
    patterns: ["verb + 出 / 起 / 下 (+ object)"],
    errors: [{ es: "El objeto va detrás del complemento: 想起了他的名字.", en: "The object follows the complement: 想起了他的名字." }],
    blank: ["起", "出", "下"],
    distract: ["到", "住", "上"],
    examples: [
      ["我想起了他的名字。", "Recordé su nombre.", "I remembered his name."],
      ["我看出他不高兴。", "Noté que no estaba contento.", "I could tell he was unhappy."],
      ["请记下我的号码。", "Anota mi número, por favor.", "Please note down my number."],
    ],
  },
  "g25-3-5.3.2-2": {
    title: { es: "Verbo + 上 / 起来: empezar", en: "Verb + 上 / 起来: beginning" },
    explanation: {
      es: "上 o 起来 detrás de un verbo o adjetivo dice que algo empieza y continúa: 爱上 (enamorarse de), 笑起来 (echarse a reír), 热起来 (empezar a hacer calor).",
      en: "上 or 起来 after a verb or adjective says something begins and goes on: 爱上 (fall for), 笑起来 (burst out laughing), 热起来 (start getting hot).",
    },
    patterns: ["verb + 上", "verb / adjective + 起来 + 了"],
    errors: [{ es: "起来 va pegado al verbo: no pongas el objeto en medio.", en: "起来 stays attached to the verb: do not put the object in between." }],
    blank: ["起来", "上", "起来"],
    distract: ["下去", "回来"],
    examples: [
      ["他笑起来了。", "Se echó a reír.", "He burst out laughing."],
      ["我爱上了这个城市。", "Me enamoré de esta ciudad.", "I fell in love with this city."],
      ["天气热起来了。", "Empezó a hacer calor.", "It has started to get hot."],
    ],
  },
  "g25-3-3.2.2-5": {
    title: { es: "看起来: parece", en: "看起来: it looks as if" },
    explanation: {
      es: "看起来 describe la apariencia y va delante del adjetivo o de la frase: 他看起来很累, 这个菜看起来很好吃.",
      en: "看起来 describes appearance and goes before the adjective or clause: 他看起来很累, 这个菜看起来很好吃.",
    },
    patterns: ["subject + 看起来 + adjective"],
    errors: [{ es: "No lo uses para sacar una conclusión lógica: para eso es 看来.", en: "Do not use it for a logical conclusion: that is 看来." }],
    blank: "起来",
    distract: ["下去", "回来"],
    examples: [
      ["他看起来很累。", "Parece muy cansado.", "He looks very tired."],
      ["这个菜看起来很好吃。", "Este plato tiene muy buena pinta.", "This dish looks delicious."],
      ["天看起来要下雨。", "El cielo parece de lluvia.", "The sky looks like rain."],
    ],
  },
  "g25-3-4-2": {
    title: { es: "从……起: a partir de", en: "从 … 起: starting from" },
    explanation: {
      es: "从 + momento + 起 marca desde cuándo empieza algo: 从明天起, 我每天跑步.",
      en: "从 + time + 起 marks when something starts: 从明天起, 我每天跑步.",
    },
    patterns: ["从 + time + 起, + action"],
    errors: [{ es: "No olvides 起: 从明天，我每天跑步 pierde el valor de inicio.", en: "Do not drop 起: 从明天，我每天跑步 loses the sense of a start." }],
    blank: "起",
    distract: ["到", "来"],
    examples: [
      ["从明天起，我每天跑步。", "A partir de mañana corro todos los días.", "From tomorrow on, I will run every day."],
      ["从今年起，他在北京工作。", "Desde este año trabaja en Pekín.", "From this year on, he works in Beijing."],
      ["从下个星期起，我们放假。", "A partir de la semana que viene tenemos vacaciones.", "From next week on, we are on holiday."],
    ],
  },
  "g25-3-5.3.4-1": {
    title: { es: "Adjetivo + 得很", en: "Adjective + 得很" },
    explanation: {
      es: "得很 detrás de un adjetivo da un grado alto, en tono coloquial: 热得很, 忙得很. Se usa sin 很 delante.",
      en: "得很 after an adjective gives a high degree in colloquial speech: 热得很, 忙得很. It is used with no 很 before.",
    },
    patterns: ["adjective + 得很"],
    errors: [{ es: "No pongas 很 delante: 很热得很 es incorrecto.", en: "Do not put 很 before: 很热得很 is wrong." }],
    blank: "得",
    distract: ["很", "的"],
    examples: [
      ["这里热得很。", "Aquí hace muchísimo calor.", "It is extremely hot here."],
      ["他忙得很。", "Está ocupadísimo.", "He is very busy indeed."],
      ["这个菜好吃得很。", "Este plato está riquísimo.", "This dish is really tasty."],
    ],
  },
};

export const units = [
  {
    n: 18, icon: "🤲", themes: ["general", "work", "tech"], title: { es: "Acciones: dar, recibir y cambiar", en: "Actions: giving, receiving and changing" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Con 把 y 被 el verbo nunca va solo: lleva siempre un complemento o 了. 把 pone el foco en lo que se hace con el objeto; 被 en lo que le ocurre.", en: "With 把 and 被 the verb is never bare: it always takes a complement or 了. 把 focuses on what is done to the object; 被 on what happens to it." } },
    lessons: [
      { title: { es: "Llevar, perder y prestar", en: "Bringing, losing and lending" }, words: "被 带 丢 借 接", writing: "被 带 丢 借", point: "g25-3-2.6.4-1", morePoints: ["g25-3-6.2.1-2"],
        extra: [["我带了一本书。", "Traje un libro.", "I brought a book."], ["我的手机丢了。", "Perdí mi celular.", "I lost my phone."], ["我想借一本书。", "Quiero tomar prestado un libro.", "I would like to borrow a book."], ["我去机场接朋友。", "Voy al aeropuerto a recoger a un amigo.", "I am going to the airport to pick up a friend."]] },
      { title: { es: "Recibir y sumar", en: "Receiving and adding" }, words: "收 受 受到 收到 加", writing: "加 收 受", point: "g25-3-6.2.1-3", morePoints: ["g25-3-6.2.2-1"],
        extra: [["我收到了你的邮件。", "Recibí tu correo.", "I received your email."], ["他受到了很多人的关心。", "Recibió la atención de mucha gente.", "He received care from many people."], ["我加了一个新朋友。", "Añadí a un nuevo amigo.", "I added a new friend."], ["他收了我的钱。", "Cogió mi dinero.", "He took my money."]] },
      { title: { es: "Participar y ayudar", en: "Taking part and helping" }, words: "参加 欢迎 帮助 办法 方法", writing: "参 法 助", point: "g25-3-6.2.2-2",
        extra: [["我想参加这个晚会。", "Quiero ir a esta fiesta.", "I want to take part in this party."], ["欢迎你来我家。", "Eres bienvenido a mi casa.", "You are welcome at my home."], ["谢谢你的帮助。", "Gracias por tu ayuda.", "Thank you for your help."], ["这个办法很好。", "Esta solución es muy buena.", "This way of doing it is very good."], ["你有什么好方法？", "¿Tienes algún buen método?", "Do you have a good method?"]] },
      { title: { es: "Cambios y sucesos", en: "Changes and events" }, words: "变 变成 变化 发生 发现", writing: "变",
        note: { title: { es: "变 y 变成", en: "变 and 变成" }, body: { es: "变 es cambiar y 变成 es convertirse en algo concreto: 水变成了冰. 发生 es ocurrir y 发现 es descubrir.", en: "变 is to change and 变成 is to turn into something specific: 水变成了冰. 发生 is to happen and 发现 is to discover." }, pattern: "A + 变成 + B" },
        extra: [["天气变了。", "El tiempo ha cambiado.", "The weather has changed."], ["水变成了冰。", "El agua se convirtió en hielo.", "The water turned into ice."], ["这里的变化很大。", "Aquí los cambios son grandes.", "The changes here are big."], ["昨天发生了一件事。", "Ayer ocurrió algo.", "Something happened yesterday."], ["我发现他不见了。", "Descubrí que había desaparecido.", "I found that he was missing."]] },
      { title: { es: "Problemas y oportunidades", en: "Problems and chances" }, words: "发展 解决 结束 经过 机会",
        note: { title: { es: "解决 y 结束", en: "解决 and 结束" }, body: { es: "解决 es resolver un problema y 结束 es terminar algo. 经过 es pasar por un sitio o por un proceso.", en: "解决 is to solve a problem and 结束 is to finish something. 经过 is to pass through a place or process." }, pattern: "解决 + 问题" },
        extra: [["中国发展得很快。", "China se desarrolla muy rápido.", "China is developing very fast."], ["这个问题解决了吗？", "¿Se resolvió este problema?", "Has this problem been solved?"], ["会议结束了。", "La reunión terminó.", "The meeting is over."], ["经过这条街，就是银行。", "Al pasar esta calle está el banco.", "Past this street is the bank."], ["这是一个好机会。", "Esta es una buena oportunidad.", "This is a good opportunity."]] },
    ],
    dialogue: [
      ["A", "你怎么了？", "¿Qué te pasa?", "What is wrong?"],
      ["B", "我的手机丢了。", "Perdí mi celular.", "I lost my phone."],
      ["A", "你把它放在哪儿了？", "¿Dónde lo dejaste?", "Where did you put it?"],
      ["B", "我把它放在桌子上了，可是不见了。", "Lo dejé en la mesa, pero desapareció.", "I put it on the table, but it has gone."],
    ],
    readings: [
      { topic: "daily", emoji: "🤲", title: { zh: "不见了的手机", es: "El celular desaparecido", en: "The missing phone" }, summary: { es: "Un celular perdido, una ayuda inesperada y un final feliz.", en: "A lost phone, unexpected help, and a happy ending." },
        sentences: [
          ["昨天下午放学以后，发生了一件让我很着急的事：我的新手机那时候不见了。", "Ayer por la tarde, después de clases, pasó algo que me puso muy nervioso: mi celular nuevo desapareció entonces.", "Yesterday afternoon after school, something happened that worried me: my new phone went missing then."],
          ["我明白记得出门以前我把手机放在房间的桌子上了，可是回到屋子一看，桌子上什么都没有。", "Recuerdo bien que antes de salir dejé el celular sobre la mesa del cuarto, pero al volver a la habitación no había nada encima.", "I remember well leaving my phone on the bedroom table before going out, yet when I got back nothing was there."],
          ["我想是自己放错了地方，在房间、沙发和书包里找了半天，还是没有找到，心里越来越急。", "Pensé que lo había dejado en otro sitio; busqué mucho rato por el cuarto, el sofá y la mochila, y continuaba sin aparecer.", "I thought I had misplaced it; I searched the room, sofa, and backpack for ages and still could not find it."],
          ["这时妈妈下班回来，发现我在屋子里走来走去，问我发生了什么事。我说我可能把手机丢了。", "En ese momento mi mamá volvió del trabajo, notó que caminaba de un lado a otro y me preguntó qué había pasado. Le dije que quizá perdí el celular.", "Just then Mom came back from work, saw me walking back and forth in the room, and asked what happened. I said I might have lost my phone."],
          ["妈妈想了一个好办法，笑着说：“别急，手机没带出门，可能被弟弟借走了。”", "Mi mamá pensó una buena solución y dijo sonriendo: «No te apures, no lo sacaste de casa; tal vez tu hermano menor lo tomó prestado».", "Mom came up with a good idea and smiled: 'Do not worry; you didn't take it outside, maybe your little brother borrowed it.'"],
          ["我马上去问弟弟，他告诉我下午一个朋友来家里做客，手机正好没电了，他就把我的手机借给那个朋友发了一封邮件，后来忘了放回来。", "Fui enseguida a preguntarle a mi hermano y me contó que por la tarde vino un amigo de visita sin batería, así que le prestó mi teléfono para mandar un correo y olvidó devolverlo.", "I went straight to ask my brother, and he told me a friend visited in the afternoon with a dead battery, so he lent my phone for an email and forgot to put it back."],
          ["本来我还有点生气，可是过了十分钟，那个朋友接到我的电话，自己把手机送回来，还对我受到的影响说对不起。", "Al principio me enojé un poco, pero diez minutos después aquel amigo recibió la llamada, trajo el teléfono y se disculpó por la molestia.", "At first I was a little upset, yet ten minutes later the friend took the call, brought the phone back himself, and apologized for the trouble."],
          ["最后这件事很快解决了。经过这次事情，我觉得以后多忙的时候，出门和回家都要看好自己的东西，别再让家人跟着担心。", "Al final el asunto se resolvió rápido. Después de esto aprendí que, por ocupado que esté, al salir y volver tengo que cuidar mis cosas para no preocupar a la familia.", "In the end it was quickly settled. After this incident, I feel that even when busy in the future, I should keep track of my things so my family does not worry."]
        ],
        question: { prompt: "最后是谁把手机送回来的？", choices: ["弟弟的朋友", "妈妈的同事", "班里的同学"], answer: 0 } },
      { topic: "daily", emoji: "🙋", title: { zh: "参加学校活动", es: "Inscripción en la actividad escolar", en: "Joining a school activity" }, summary: { es: "Un diálogo en la oficina estudiantil sobre cómo participar y ayudar.", en: "A service dialogue at the student office about joining and helping out." },
        sentences: [
          ["王兰：老师您好！我刚才收到学校网站发的邮件，想来参加下个星期的文化晚会，请问在这里办吗？", "Wang Lan: ¡Hola, profesora! Acabo de recibir el correo de la web escolar y quiero participar en la gala cultural de la próxima semana; ¿se anota uno aquí?", "Wang Lan: Hello, teacher! I just got the email from the school website and want to join next week's cultural gala; do I sign up here?"],
          ["老师：欢迎欢迎！对，就在这里写名字。只要在这张名单上写上你的名字和电话号码就完成了。你想参加哪一个？", "Profesora: ¡Bienvenida! Sí, aquí mismo te anotas. Con escribir tu nombre y teléfono en esta lista queda listo. ¿En qué sección quieres participar?", "Teacher: Welcome! Yes, write your name right here. Just put your name and phone number on this list and it is done. Which part do you want to join?"],
          ["王兰：我想带外国留学生在校园里走走，这样也有机会练习外语、认识新朋友。", "Wang Lan: Quiero guiar a estudiantes extranjeros a recorrer el campus; así también tengo oportunidad de practicar idiomas y conocer nuevos amigos.", "Wang Lan: I want to take international students for a walk around campus, so I also get a chance to practise languages and meet new friends."],
          ["老师：这个办法真好！他们刚来中国不久，对这里的变化还不太了解，非常想要中国同学的热情帮助。", "Profesora: ¡Qué buena idea! Acaban de llegar a China, aún no conocen bien los cambios de aquí y les viene muy bien la ayuda amable de compañeros chinos.", "Teacher: That is a great approach! They arrived in China not long ago, do not know local changes well yet, and really appreciate warm help from Chinese classmates."],
          ["王兰：那晚会哪天开始，几点结束？那天上午我还有一节数学课，不知道时间能不能解决？", "Wang Lan: ¿Qué día empieza el evento y a qué hora termina? Esa mañana tengo una clase de matemáticas y no sé si podré acomodar el horario.", "Wang Lan: Which day does the event start and when does it end? That morning I still have a maths class, so I am not sure about the schedule."],
          ["老师：星期六下午两点开始，五点结束，和工作日上课时间不是一回事。到时候如果有问题，我们还有好办法帮你解决。星期五我会再发邮件告诉大家，别忘了看！", "Profesora: Empieza el sábado a las dos de la tarde y termina a las cinco, así que no choca con las clases. Si surge algún problema buscamos cómo resolverlo. El viernes mando correo recordatorio, ¡no olvides revisarlo!", "Teacher: It starts Saturday at two p.m. and ends at five, separate from weekday classes. If any problem comes up we will find a way to solve it. I'll email a reminder on Friday—don't forget to look!"]
        ],
        question: { prompt: "学校的这个文化晚会什么时候开始？", choices: ["星期六下午两点到五点", "星期五上午八点到十一点", "星期天晚上六点到九点"], answer: 0 } },
    ],
  },
  {
    n: 19, icon: "🧩", themes: ["general", "opinion", "emotion"], title: { es: "Resultados, obligación y descripciones", en: "Results, obligation and descriptions" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "得 tiene tres usos: dé («obtener»), děi («tener que») y de (complemento). 地 convierte un adjetivo en adverbio: 慢慢地走. 起来 puede significar «empezar» (笑起来) o «parecer» (看起来).", en: "得 has three uses: dé («to get»), děi («have to») and de (complement). 地 turns an adjective into an adverb: 慢慢地走. 起来 can mean «to begin» (笑起来) or «to seem» (看起来)." } },
    lessons: [
      { title: { es: "得, 地 y 该", en: "得, 地 and 该" }, words: "得#1 得到 得#2 地 该", writing: "该", point: "g25-3-4-9",
        extra: [["他得到了很多帮助。", "Recibió mucha ayuda.", "He got a lot of help."], ["他慢慢地走。", "Camina despacito.", "He walks slowly.", { prefer: { 地: "de5" } }], ["我得去学校了。", "Tengo que ir a la escuela.", "I have to go to school now.", { prefer: { 得: "dei3" } }]] },
      { title: { es: "Deber y necesitar", en: "Obligation and need" }, words: "应该 需要 会 用 试", writing: "应", point: "g25-3-2.2.1-1",
        extra: [["你应该多休息。", "Deberías descansar más.", "You should rest more."], ["我需要你的帮助。", "Necesito tu ayuda.", "I need your help."], ["他会做很多菜。", "Sabe cocinar muchos platos.", "He can cook many dishes."], ["请用这个杯子。", "Use esta taza, por favor.", "Please use this cup."], ["你试一下这件衣服。", "Pruébate esta prenda.", "Try on this piece of clothing."]] },
      { title: { es: "Empezar y parecer", en: "Beginning and seeming" }, words: "起 回 长 行 差", point: "g25-3-5.3.2-1", morePoints: ["g25-3-5.3.2-2", "g25-3-3.2.2-5", "g25-3-4-2"],
        extra: [["这件事我听过两回。", "He oído esto dos veces.", "I have heard about this twice."], ["这样行不行？", "¿Así está bien?", "Is this OK?"], ["我的钱差一块。", "Me faltan un yuan.", "I am one yuan short."], ["这条河很长。", "Este río es muy largo.", "This river is very long."]] },
      { title: { es: "Seco, corto y sencillo", en: "Dry, short and simple" }, words: "干 短 旧 方便 简单", point: "g25-3-5.3.4-1",
        extra: [["衣服干了。", "La ropa ya está seca.", "The clothes are dry."], ["这条裙子很短。", "Esta falda es muy corta.", "This skirt is very short."], ["这个手机太旧了。", "Este celular es muy viejo.", "This phone is too old."], ["这个办法很方便。", "Este método es muy cómodo.", "This method is very convenient."], ["这个题很简单。", "Esta pregunta es muy sencilla.", "This question is very simple."]] },
      { title: { es: "Cómo es algo", en: "What something is like" }, words: "安静 安全 聪明 合适 可爱", writing: "安 合 全 适",
        note: { title: { es: "Adjetivos útiles", en: "Useful adjectives" }, body: { es: "安静 es tranquilo, 安全 es seguro, 聪明 es inteligente, 合适 es adecuado y 可爱 es adorable.", en: "安静 is quiet, 安全 is safe, 聪明 is clever, 合适 is suitable and 可爱 is lovely." }, pattern: "很 + adjective" },
        extra: [["图书馆很安静。", "La biblioteca es muy tranquila.", "The library is very quiet."], ["这里很安全。", "Aquí es muy seguro.", "It is very safe here."], ["他很聪明。", "Es muy inteligente.", "He is very clever."], ["这件衣服很合适。", "Esta prenda te queda bien.", "This piece of clothing fits well."], ["小狗很可爱。", "El perrito es adorable.", "The puppy is lovely."]] },
    ],
    dialogue: [
      ["A", "这件衣服你试一下。", "Pruébate esta prenda.", "Try on this piece of clothing."],
      ["B", "看起来很合适，可是有点儿短。", "Parece que me queda bien, pero es un poco corta.", "It looks fine, but it is a bit short."],
      ["A", "那你应该试试大的。", "Entonces deberías probar una más grande.", "Then you should try a bigger one."],
      ["B", "好，我再试一件。", "Bien, pruebo otra.", "OK, I will try another one."],
    ],
    readings: [
      { topic: "daily", emoji: "🧩", title: { zh: "买新衣服", es: "Comprar ropa nueva", en: "Buying new clothes" }, summary: { es: "Una tarde probando ropa cómoda y eligiendo el tamaño adecuado.", en: "An afternoon trying on practical clothes and finding the right fit." },
        sentences: [
          ["天气慢慢变凉快了，我发现我的旧大衣有点短，也不太好，看来得去买件新衣服。", "El tiempo se volvió más fresco poco a poco y noté que mi abrigo viejo ya me queda algo corto y no está muy bien, así que toca comprar ropa nueva.", "The weather has turned cooler little by little, and I noticed my old coat is short and not great, so I need to buy new clothes."],
          ["星期天下午，我和好朋友王兰一起坐地铁去市里那家大商店，坐地铁过去特别方便。", "El domingo por la tarde fui con mi buena amiga Wang Lan en metro a esa tienda grande de la ciudad; ir en metro resulta muy cómodo.", "On Sunday afternoon my good friend Wang Lan and I took the subway to that big city store—taking the subway is super convenient."],
          ["走进店里，我看见商店里的衣服特别多，虽然简单，但是看起来都非常漂亮。", "Al entrar a la tienda vi muchísima ropa; aunque los diseños son sencillos, todos se ven muy bonitos.", "Walking into the shop, I saw tons of clothes; although they are simple, they all look very nice."],
          ["我先拿了一件白色的上衣试了一下，王兰看了一遍笑着说：“颜色不错，不过这件差了一点儿，太短了。”", "Primero me probé una prenda blanca; Wang Lan la miró y dijo sonriendo: «El color está bien, pero esta queda un poquito corta».", "I first tried on a white top; Wang Lan looked it over and smiled: 'Nice colour, though this one is a little short.'"],
          ["后来我又换了一件蓝长大衣，穿着合适，穿上去很可爱，也很舒服。", "Luego me cambié por un abrigo largo azul; el calce me queda perfecto y puesto se ve lindo y cómodo.", "Later I switched to a long blue coat; the fit is suitable, and on me it looks both cute and comfortable."],
          ["妈妈常说，买东西应该多比较、多试几回，不能看好看不好，更要看看平时用不用得上、洗完是不是容易干。", "Mi mamá siempre dice que al comprar conviene comparar y probar varias veces: no mirar solo si es bonito, sino si sirve en el día a día y se seca fácil.", "Mom always says when shopping you should compare and try on a few times: don't just look at appearance, check if it is practical daily and dries easily."],
          ["这件蓝大衣两百块钱，钱不多，用手机给钱也很方便，几分钟就好了。", "Este abrigo azul cuesta doscientos yuanes, no es caro, y pagar con el celular es muy cómodo: en unos minutos queda listo.", "This blue coat is two hundred yuan, not expensive, and paying with a phone is easy—done in minutes."],
          ["回家以后我慢慢地把新衣服放好，想到明天起就能穿上它去学校，心里开心极了！", "Al volver a casa guardé con calma la ropa nueva; pensar que desde mañana podré ponérmela para ir a la escuela me pone muy feliz.", "Back home I slowly put away the new coat; thinking I can wear it to school starting tomorrow makes me super happy!", { prefer: { 地: "de5" } }]
        ],
        question: { prompt: "最后“我”决定买哪一件衣服？", choices: ["蓝大衣", "白色上衣", "黄色的旧大衣"], answer: 0 } },
      { topic: "daily", emoji: "📚", title: { zh: "预订安静自习室", es: "Reservar una sala de estudio tranquila", en: "Booking a quiet study room" }, summary: { es: "Un diálogo de atención en la biblioteca sobre salas de estudio y reglas.", en: "A library desk dialogue about booking quiet study rooms and rules." },
        sentences: [
          ["李明：老师您好！下星期我要准备一个很大的考试，需要一个安静、安全的屋子复习，请问图书馆这里有没有这样的小教室？", "Li Ming: ¡Hola, profesora! La semana que viene tengo que preparar un gran examen y necesito una sala tranquila y segura para repasar; ¿tienen salitas así aquí en la biblioteca?", "Li Ming: Hello, teacher! Next week I have to prepare for a major exam and need a quiet, safe room to review; do you have small classrooms like that here at the library?"],
          ["老师：有啊！我们二楼最里面有几间小教室，特别安静，桌子和椅子也很合适一个人学习。", "Profesora: ¡Sí! Al fondo del segundo piso tenemos varias salitas muy silenciosas, con mesa y silla adecuadas para estudiar solo.", "Teacher: Yes! At the back of the second floor we have several small classrooms that are super quiet, with suitable desks and chairs for solo study."],
          ["李明：太好了！我应该怎么用呢？方法是不是有点难，我怕自己不会用电脑。", "Li Ming: ¡Qué bien! ¿Cómo debo usarla? ¿Es un poco difícil el método? Me da miedo no saber usar la computadora.", "Li Ming: Great! How should I use it? Is the process a little hard? I am worried I won't know how to use the computer."],
          ["老师：一点也不难，简单得很！你用手机打开学校网站，选好时间点一下就行，比以前方便多了。", "Profesora: ¡Para nada difícil, es sencillísimo! Abre la web de la escuela en tu celular y elige la hora; es mucho más práctico que antes.", "Teacher: Not hard at all—super simple! Open the school website on your phone and pick a time; it is much more convenient than before."],
          ["李明：那我用学生卡试一下！对了，里面可以用电脑和耳机吗？天气有点干，我能带矿泉水进去吗？", "Li Ming: ¡Entonces pruebo ahora con mi tarjeta de estudiante! Por cierto, ¿se puede usar computadora y audífonos adentro? ¿Puedo llevar agua mineral?", "Li Ming: Then let me try with my student card! By the way, can I use a laptop and earphones inside, and bring mineral water?"],
          ["老师：电脑、耳机和水瓶子都可以带，不过一定要把水放好，别放到桌子和旧书上面。记住每天晚上十点前得离开屋子，这样大家明天早上才能用上一个干净房间。", "Profesora: Puedes llevar computadora, audífonos y botella de agua, pero deja bien la botella y no la pongas sobre la mesa ni los libros antiguos. Recuerda salir antes de las diez de la noche.", "Teacher: Laptop, earphones, and water bottle are all allowed, just place the bottle safely and not on the desk or old books. Remember you must leave before ten p.m.", { prefer: { 得: "dei3" } }]
        ],
        question: { prompt: "去安静的小教室学习时应该注意什么？", choices: ["晚上十点前离开而且放好水瓶子", "不能带电脑和耳机进去", "必须每天早上七点去开门"], answer: 0 } },
    ],
  },
];
