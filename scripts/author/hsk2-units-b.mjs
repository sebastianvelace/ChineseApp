/** HSK 2, units 5-8 (see hsk2-units.mjs for the shape). Every line is [hanzi, Spanish, English]. */

export const points = {
  "g25-2-6.3.1-1": {
    title: { es: "是 para describir: 是……的", en: "是 to describe: 是 … 的" },
    explanation: {
      es: "是 une un sujeto con lo que es o cómo es. Con un adjetivo o un nombre + 的 describe una característica: 这个杯子是新的.",
      en: "是 links a subject to what it is or what it is like. With an adjective or noun + 的 it describes a feature: 这个杯子是新的.",
    },
    patterns: ["subject + 是 + noun", "subject + 是 + adjective / noun + 的"],
    errors: [{ es: "No olvides 的 al describir: 这个杯子是新 queda incompleto.", en: "Do not drop 的 when describing: 这个杯子是新 sounds unfinished." }],
    blank: "是",
    examples: [
      ["我爷爷是医生。", "Mi abuelo es médico.", "My grandpa is a doctor."],
      ["这个杯子是新的。", "Esta taza es nueva.", "This cup is new."],
      ["我的丈夫是北京人。", "Mi esposo es de Pekín.", "My husband is from Beijing."],
    ],
  },
  "g25-2-5.2-1": {
    title: { es: "Predicado nominal", en: "Noun phrase as predicate" },
    explanation: {
      es: "Con la fecha, la edad o el origen se puede omitir 是: 今天星期五, 奶奶七十岁. Es el estilo normal al hablar.",
      en: "With dates, ages or origin you can leave out 是: 今天星期五, 奶奶七十岁. This is normal in speech.",
    },
    patterns: ["subject + number + 岁", "time / date as predicate"],
    errors: [{ es: "No hace falta 是 con la edad: 奶奶是七十岁 suena forzado.", en: "You do not need 是 with age: 奶奶是七十岁 sounds forced." }],
    blank: ["五", "七", "北京"],
    distract: ["三", "六", "八", "中国"],
    examples: [
      ["今天星期五。", "Hoy es viernes.", "Today is Friday."],
      ["我奶奶七十岁。", "Mi abuela tiene setenta años.", "My grandma is seventy years old."],
      ["我妻子北京人。", "Mi esposa es de Pekín.", "My wife is from Beijing."],
    ],
  },
  "g25-2-6.1.1-1": {
    title: { es: "Predicado con sujeto y verbo", en: "Subject-predicate predicate" },
    explanation: {
      es: "El predicado puede ser otra oración: 我头疼, 他身体很好. El tema va primero y después se comenta una parte.",
      en: "The predicate can be a clause of its own: 我头疼, 他身体很好. The topic comes first, then a part of it is commented on.",
    },
    patterns: ["topic + subject + predicate"],
    errors: [{ es: "No pongas 的 entre las dos partes: 他的身体很好 es otro significado.", en: "Do not add 的 between the parts: 他的身体很好 is a different structure." }],
    blank: ["身体", "头", "眼睛"],
    distract: ["手", "身体", "头"],
    examples: [
      ["他身体很好。", "Él está muy sano.", "He is in good health."],
      ["我头很疼。", "Me duele mucho la cabeza.", "My head hurts a lot."],
      ["奶奶眼睛不好。", "Mi abuela no ve bien.", "Grandma's eyesight is not good."],
    ],
  },
  "g25-2-6.3.6-1": {
    title: { es: "Pedir u ordenar: 请 / 叫 / 让", en: "Causing: 请 / 叫 / 让" },
    explanation: {
      es: "请, 叫 y 让 piden a alguien que haga algo. La persona va entre los dos verbos: 老师让我们读书.",
      en: "请, 叫 and 让 ask someone to do something. The person sits between the two verbs: 老师让我们读书.",
    },
    patterns: ["subject + 请 / 叫 / 让 + person + verb"],
    errors: [{ es: "No repitas el sujeto: 老师让我们我们读书 es incorrecto.", en: "Do not repeat the subject: 老师让我们我们读书 is wrong." }],
    blank: "让",
    distract: ["请", "叫"],
    examples: [
      ["老师让我们读书。", "El profesor nos pide que leamos.", "The teacher asks us to read."],
      ["妈妈叫我打开门。", "Mi mamá me pide que abra la puerta.", "Mom tells me to open the door."],
      ["请你告诉我。", "Por favor, dímelo.", "Please tell me."],
    ],
  },
  "g25-2-2.2.3-1": {
    title: { es: "Verbos con objeto: 帮忙", en: "Verb-object words: 帮忙" },
    explanation: {
      es: "帮忙 ya contiene un objeto (忙), por eso no lleva otro detrás. Se inserta a quien se ayuda en medio: 帮我一个忙, 帮你的忙. Pasa igual con 游泳, 跳舞 y 跑步.",
      en: "帮忙 already holds an object (忙), so it cannot take another after it. You insert the person helped in the middle: 帮我一个忙, 帮你的忙. 游泳, 跳舞 and 跑步 work the same way.",
    },
    patterns: ["帮 + person + 一个忙", "帮 + person + 的忙"],
    errors: [{ es: "No añadas objeto detrás: 帮忙我 es incorrecto; di 帮我的忙.", en: "Do not add an object after: 帮忙我 is wrong; say 帮我的忙." }],
    blank: "帮",
    distract: ["让", "请"],
    examples: [
      ["你能帮我一个忙吗？", "¿Me puedes hacer un favor?", "Can you do me a favor?"],
      ["他帮了我一个忙。", "Me hizo un favor.", "He did me a favor."],
      ["我想帮你的忙。", "Quiero ayudarte.", "I want to help you."],
    ],
  },
  "g25-2-2.3.2-1": {
    title: { es: "自己: uno mismo", en: "自己: oneself" },
    explanation: {
      es: "自己 recalca que lo hace la propia persona, sin ayuda: 我自己做饭. También significa «propio»: 自己的家.",
      en: "自己 stresses that the person does it alone: 我自己做饭. It also means «own»: 自己的家.",
    },
    patterns: ["subject + 自己 + verb", "自己的 + noun"],
    errors: [{ es: "Va antes del verbo: 我做饭自己 es incorrecto.", en: "It goes before the verb: 我做饭自己 is wrong." }],
    blank: "自己",
    examples: [
      ["我自己做饭。", "Cocino yo mismo.", "I cook for myself."],
      ["他想自己去北京。", "Quiere ir solo a Pekín.", "He wants to go to Beijing on his own."],
      ["请你介绍一下自己。", "Preséntate, por favor.", "Please introduce yourself."],
    ],
  },
  "g25-2-2.3.3-1": {
    title: { es: "这么, 那么, 这样, 那样, 每", en: "这么, 那么, 这样, 那样, 每" },
    explanation: {
      es: "这么 y 那么 van delante de un adjetivo y dan grado: 这么冷. 这样 y 那样 sustituyen una manera: 这样说. 每 va con un clasificador: 每天.",
      en: "这么 and 那么 go before an adjective and give degree: 这么冷. 这样 and 那样 stand for a manner: 这样说. 每 goes with a measure word: 每天.",
    },
    patterns: ["这么 / 那么 + adjective", "这样 / 那样 + verb", "每 + measure word"],
    errors: [{ es: "每 pide clasificador: di 每个人 o 每天, no 每人个.", en: "每 needs a measure word: say 每个人 or 每天." }],
    blank: ["这么", "那么", "每"],
    distract: ["这样", "那样", "这么", "那么"],
    examples: [
      ["今天这么冷，别出门。", "Hace tanto frío hoy; no salgas.", "It is so cold today; don't go out."],
      ["他汉语说得那么好！", "¡Habla tan bien el chino!", "He speaks Chinese so well!"],
      ["我每天都这样学汉语。", "Estudio chino así todos los días.", "I study Chinese like this every day."],
    ],
  },
  "g25-2-2.6.1-1": {
    title: { es: "Clasificadores especiales: 条, 位, 间, 名", en: "Special measure words: 条, 位, 间, 名" },
    explanation: {
      es: "Cada clasificador va con ciertos nombres: 位 para personas con respeto (一位老师), 名 para ocupaciones (一名学生), 间 para locales (一间商店) y 条 para cosas largas (一条鱼).",
      en: "Each measure word goes with certain nouns: 位 for respected people (一位老师), 名 for roles (一名学生), 间 for rooms and shops (一间商店) and 条 for long things (一条鱼).",
    },
    patterns: ["number + 位 / 名 / 间 / 条 + noun"],
    errors: [{ es: "No uses 个 para todo: 一位老师 es más cortés que 一个老师.", en: "Do not use 个 for everything: 一位老师 is more polite than 一个老师." }],
    blank: ["位", "名", "间"],
    distract: ["个", "本", "只"],
    examples: [
      ["这位老师很好。", "Este profesor es muy bueno.", "This teacher is very good."],
      ["他是一名学生。", "Él es estudiante.", "He is a student."],
      ["这间商店很大。", "Esta tienda es muy grande.", "This shop is very big."],
    ],
  },
  "g25-2-8.1-1": {
    title: { es: "Ordinales con número + clasificador", en: "Ordinals with number + measure word" },
    explanation: {
      es: "Con 楼, 号 y 班 no hace falta 第: 三楼 es el tercer piso, 五号 es el día cinco.",
      en: "With 楼, 号 and 班 you do not need 第: 三楼 is the third floor, 五号 is the fifth.",
    },
    patterns: ["number + 楼 / 号 / 班"],
    errors: [{ es: "No pongas 第 aquí: 第三楼 no se usa para el piso.", en: "Do not add 第 here: 第三楼 is not used for the floor." }],
    blank: ["七", "十", "八"],
    distract: ["五", "二", "六"],
    examples: [
      ["我住七楼。", "Vivo en el séptimo piso.", "I live on the seventh floor."],
      ["今天十号。", "Hoy es día diez.", "Today is the tenth."],
      ["我在八号楼。", "Estoy en el edificio ocho.", "I am in building eight."],
    ],
  },

  "g25-2-3.1.2-1": {
    title: { es: "Frase con 的", en: "The 的 phrase" },
    explanation: {
      es: "Una palabra + 的 puede quedarse sola cuando ya se sabe de qué se habla: 红色的 es «el rojo», 我的 es «el mío».",
      en: "A word + 的 can stand alone when it is clear what is meant: 红色的 is «the red one», 我的 is «mine».",
    },
    patterns: ["noun / adjective + 的"],
    errors: [{ es: "No repitas el nombre: 红色的杯子 sólo si hace falta; si no, 红色的.", en: "Do not repeat the noun when it is clear: 红色的 is enough." }],
    blank: ["的", "的", "的"],
    distract: ["了", "吗"],
    examples: [
      ["那个杯子是白色的。", "Esa taza es blanca.", "That cup is white."],
      ["我要黑色的。", "Quiero el negro.", "I want the black one."],
      ["这本书是我的，那本是他的。", "Este libro es mío y aquel es de él.", "This book is mine and that one is his."],
    ],
  },
  "g25-2-5.3-1": {
    title: { es: "Verbo o frase como atributo", en: "A verb or clause as modifier" },
    explanation: {
      es: "Un verbo o una oración corta + 的 describe el nombre que sigue: 我买的衣服 es «la ropa que compré».",
      en: "A verb or short clause + 的 describes the noun after it: 我买的衣服 is «the clothes I bought».",
    },
    patterns: ["verb / clause + 的 + noun"],
    errors: [{ es: "El nombre va al final: 衣服我买的 es incorrecto.", en: "The noun comes last: 衣服我买的 is wrong." }],
    blank: ["买", "喜欢", "做"],
    distract: ["吃", "看", "喝"],
    examples: [
      ["这是我买的衣服。", "Esta es la ropa que compré.", "These are the clothes I bought."],
      ["她喜欢吃的东西很多。", "Hay muchas cosas que le gusta comer.", "There are many things she likes to eat."],
      ["我妈妈做的菜很好吃。", "La comida que hace mi mamá es muy rica.", "The food my mom cooks is delicious."],
    ],
  },
  "g25-2-2.8.3-1": {
    title: { es: "给: para alguien", en: "给: for someone" },
    explanation: {
      es: "给 + persona + verbo dice para quién se hace la acción: 我给你点一杯咖啡. Va antes del verbo.",
      en: "给 + person + verb says for whom the action is done: 我给你点一杯咖啡. It goes before the verb.",
    },
    patterns: ["给 + person + verb"],
    errors: [{ es: "No lo pongas después del verbo en este uso: 点给你咖啡 cambia el sentido.", en: "Do not put it after the verb in this use: 点给你咖啡 changes the meaning." }],
    blank: "给",
    distract: ["和", "在"],
    examples: [
      ["我给你点一杯咖啡。", "Te pido un café.", "I'll order you a coffee."],
      ["老师给我们打电话。", "El profesor nos llama por teléfono.", "The teacher phones us."],
      ["他给朋友买了一本书。", "Le compró un libro a su amigo.", "He bought his friend a book."],
    ],
  },
  "g25-2-3.3.1-1": {
    title: { es: "什么的: y cosas así", en: "什么的: and so on" },
    explanation: {
      es: "什么的 va al final de una lista corta y significa «etcétera»: 红茶、绿茶什么的.",
      en: "什么的 goes at the end of a short list and means «and so on»: 红茶、绿茶什么的.",
    },
    patterns: ["A、B + 什么的"],
    errors: [{ es: "Pon una lista antes: 我喜欢什么的 no tiene sentido.", en: "Put a list first: 我喜欢什么的 makes no sense." }],
    blank: "什么",
    distract: ["怎么", "哪"],
    examples: [
      ["我喜欢红茶、绿茶什么的。", "Me gustan el té rojo, el té verde y cosas así.", "I like black tea, green tea and so on."],
      ["我们喝了咖啡、奶茶什么的。", "Tomamos café, té con leche y cosas así.", "We had coffee, milk tea and so on."],
      ["桌子上有书、杯子什么的。", "En la mesa hay libros, tazas y cosas así.", "On the table there are books, cups and so on."],
    ],
  },
  "g25-2-2.6.1-2": {
    title: { es: "Clasificadores tomados de nombres: 包", en: "Borrowed measure words: 包" },
    explanation: {
      es: "Algunos nombres hacen de clasificador: 包 (paquete) en 一包茶, y igual 杯 en 一杯茶.",
      en: "Some nouns act as measure words: 包 (pack) in 一包茶, like 杯 in 一杯茶.",
    },
    patterns: ["number + 包 + noun"],
    errors: [{ es: "No uses 个 con 茶: 一个茶 se entiende «una taza» sólo hablando.", en: "Do not use 个 with 茶 in writing: 一个茶 is only casual speech." }],
    blank: "包",
    distract: ["杯", "个"],
    examples: [
      ["我买了两包红茶。", "Compré dos paquetes de té rojo.", "I bought two packs of black tea."],
      ["他买了一包肉。", "Compró un paquete de carne.", "He bought a pack of meat."],
      ["请给我三包绿茶。", "Deme tres paquetes de té verde, por favor.", "Please give me three packs of green tea."],
    ],
  },
  "g25-2-2.5-1": {
    title: { es: "万, 好多 y 多", en: "万, 好多 and 多" },
    explanation: {
      es: "万 es diez mil: 一万块. 好多 significa «muchísimos»: 好多人. 多 detrás de un número dice «y pico»: 十多个.",
      en: "万 is ten thousand: 一万块. 好多 means «a great many»: 好多人. 多 after a number means «and a bit more»: 十多个.",
    },
    patterns: ["number + 万", "好多 + noun", "number + 多 + measure word"],
    errors: [{ es: "No digas 很多多; 好多 ya es «muchos».", en: "Do not say 很多多; 好多 already means «many»." }],
    blank: ["万", "多", "多"],
    distract: ["少", "大", "小"],
    examples: [
      ["他有一万块钱。", "Tiene diez mil yuanes.", "He has ten thousand yuan."],
      ["商店里有好多人。", "En la tienda hay muchísima gente.", "There are a great many people in the shop."],
      ["我有十多本书。", "Tengo unos diez y pico libros.", "I have more than ten books."],
    ],
  },
  "g25-2-6.3.7-1": {
    title: { es: "Dar algo a alguien: 送给", en: "Giving: 送给" },
    explanation: {
      es: "Verbo + 给 + quien recibe + lo que se da: 我送给奶奶一块手表. El receptor va antes que el objeto.",
      en: "Verb + 给 + receiver + thing given: 我送给奶奶一块手表. The receiver comes before the object.",
    },
    patterns: ["subject + 送给 + person + thing"],
    errors: [{ es: "No cambies el orden: 送给手表奶奶 es incorrecto.", en: "Do not swap the order: 送给手表奶奶 is wrong." }],
    blank: "给",
    distract: ["在", "和"],
    examples: [
      ["我送给奶奶一块手表。", "Le regalo un reloj a mi abuela.", "I give my grandma a watch."],
      ["他送给朋友一条裤子。", "Le regala unos pantalones a su amigo.", "He gives his friend a pair of trousers."],
      ["老师送给我们一本书。", "El profesor nos regala un libro.", "The teacher gives us a book."],
    ],
  },
  "g25-2-2.7.6-1": {
    title: { es: "再 y 就", en: "再 and 就" },
    explanation: {
      es: "再 + verbo es repetir la acción más adelante: 明天再来. 就 enlaza dos acciones seguidas: 吃了饭就去.",
      en: "再 + verb repeats the action later: 明天再来. 就 links two actions in a row: 吃了饭就去.",
    },
    patterns: ["再 + verb", "verb + 了 + object + 就 + verb"],
    errors: [{ es: "再 es futuro; para el pasado usa 又.", en: "再 is for the future; for the past use 又." }],
    blank: ["再", "再", "就"],
    distract: ["就", "也", "都"],
    examples: [
      ["你明天再来吧。", "Ven mañana otra vez.", "Come again tomorrow."],
      ["请你再说一次。", "Dilo una vez más, por favor.", "Please say it once more."],
      ["我们吃了饭就去商场。", "En cuanto comamos, vamos al centro comercial.", "We will go to the mall as soon as we eat."],
    ],
  },
};

export const units = [
  {
    n: 5, icon: "👵", themes: ["home", "work", "general"], title: { es: "La familia y la casa", en: "Family and home" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para presentar a la familia se dice 我奶奶, 我爷爷 con 我 delante, sin 的. Con 位 y 名 se habla con más respeto de las personas.", en: "To introduce family say 我奶奶, 我爷爷 with 我 in front, with no 的. 位 and 名 speak of people with more respect." } },
    lessons: [
      { title: { es: "Los abuelos y la pareja", en: "Grandparents and spouse" }, words: "奶奶 爷爷 丈夫 妻子", point: "g25-2-6.3.1-1", morePoints: ["g25-2-5.2-1"],
        extra: [["我奶奶很高兴。", "Mi abuela está muy contenta.", "My grandma is very happy."], ["我爷爷喜欢喝茶。", "A mi abuelo le gusta el té.", "My grandpa likes tea."], ["她的丈夫在医院工作。", "Su esposo trabaja en el hospital.", "Her husband works at the hospital."]] },
      { title: { es: "Niños y clasificadores", en: "Children and measure words" }, words: "男孩儿 女孩儿 小孩儿 间 位 名", point: "g25-2-2.6.1-1", morePoints: ["g25-2-8.1-1"],
        extra: [["那个男孩儿很高。", "Ese niño es muy alto.", "That boy is very tall."], ["这个女孩儿是我的同学。", "Esta niña es mi compañera.", "This girl is my classmate."], ["小孩儿喜欢吃苹果。", "A los niños les gusta comer manzanas.", "Kids like eating apples."]] },
      { title: { es: "Ayudar y pedir", en: "Helping and asking" }, words: "打开 帮 帮忙 告诉 让 拿", point: "g25-2-6.3.6-1", morePoints: ["g25-2-2.2.3-1"],
        extra: [["请帮我打开门。", "Ayúdame a abrir la puerta, por favor.", "Please help me open the door."], ["他帮我拿了一本书。", "Me ayudó a llevar un libro.", "He helped me carry a book."], ["你告诉我，他在哪儿？", "Dime dónde está él.", "Tell me where he is."]] },
      { title: { es: "Por uno mismo", en: "On your own" }, words: "介绍 自己 这么 那么 这样 那样 每", point: "g25-2-2.3.2-1", morePoints: ["g25-2-2.3.3-1"],
        extra: [["我想介绍我的朋友。", "Quiero presentar a mi amigo.", "I want to introduce my friend."], ["他每天都很忙。", "Cada día está muy ocupado.", "He is busy every day."], ["这样做很好。", "Hacerlo así está muy bien.", "It is good to do it like this."]] },
    ],
    dialogue: [
      ["A", "这位是谁？", "¿Quién es esta persona?", "Who is this person?"],
      ["B", "这是我奶奶，那位是我爷爷。", "Es mi abuela y ese señor es mi abuelo.", "This is my grandma, and that gentleman is my grandpa."],
      ["A", "他们多大了？", "¿Cuántos años tienen?", "How old are they?"],
      ["B", "奶奶七十岁，爷爷七十二岁。", "Mi abuela tiene setenta y mi abuelo setenta y dos.", "Grandma is seventy and Grandpa is seventy-two."],
      ["A", "请你告诉我，他们喜欢什么？", "Dime, ¿qué les gusta?", "Tell me, what do they like?"],
      ["B", "他们喜欢喝茶。", "Les gusta el té.", "They like tea."],
    ],
    reading: { topic: "daily", emoji: "👵", title: { zh: "我的家", es: "Mi familia", en: "My family" }, summary: { es: "Presentar a la familia.", en: "Introducing the family." },
      sentences: [["我家有六个人，有爷爷、奶奶、爸爸、妈妈、我和妹妹。", "En mi casa somos seis: abuelo, abuela, papá, mamá, mi hermana y yo.", "There are six of us: Grandpa, Grandma, Dad, Mom, my sister and me."], ["爷爷是医生，奶奶是老师。", "Mi abuelo es médico y mi abuela es maestra.", "Grandpa is a doctor and Grandma is a teacher."], ["他们都七十岁了，每天都很忙。", "Los dos tienen setenta años y cada día están muy ocupados.", "They are both seventy and busy every day."], ["我是男孩儿，妹妹是女孩儿。", "Yo soy un niño y mi hermana es una niña.", "I am a boy and my sister is a girl."], ["妹妹是小孩儿，她自己不会打开门。", "Mi hermana es pequeña y no sabe abrir la puerta sola.", "My sister is little and cannot open the door by herself."], ["我经常帮她打开门。", "Con frecuencia la ayudo a abrir la puerta.", "I often help her open the door."], ["奶奶让我告诉妹妹：别拿这么多东西。", "Mi abuela me pide que le diga a mi hermana que no lleve tantas cosas.", "Grandma asks me to tell my sister not to carry so many things."], ["我们都很快乐。", "Todos somos felices.", "We are all happy."]] },
  },
  {
    n: 6, icon: "🛍️", themes: ["shopping", "general"], title: { es: "Compras y colores", en: "Shopping and colours" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para pedir se usa 点 (点一杯咖啡) y para regalar 送给. Un clasificador de contenedor, como 包 o 杯, sirve para pedir bebidas y comida.", en: "To order use 点 (点一杯咖啡) and to give a present 送给. A container measure word such as 包 or 杯 works for ordering drinks and food." } },
    lessons: [
      { title: { es: "Colores", en: "Colours" }, words: "红色 白色 黑色 绿色 颜色", point: "g25-2-3.1.2-1", morePoints: ["g25-2-5.3-1"],
        extra: [["我喜欢红色。", "Me gusta el rojo.", "I like red."], ["你喜欢什么颜色？", "¿Qué color te gusta?", "What colour do you like?"], ["黑色的手机很贵。", "El celular negro es muy caro.", "The black phone is very expensive."]] },
      { title: { es: "Té y café", en: "Tea and coffee" }, words: "红茶 绿茶 奶茶 咖啡 点", point: "g25-2-2.8.3-1", morePoints: ["g25-2-3.3.1-1"],
        extra: [["我想喝一杯咖啡。", "Quiero tomar un café.", "I would like a cup of coffee."], ["你点什么？", "¿Qué pides?", "What are you ordering?"], ["奶茶不太贵。", "El té con leche no es muy caro.", "Milk tea is not very expensive."]] },
      { title: { es: "Comida y cantidades", en: "Food and amounts" }, words: "肉 鱼 包 条 万", point: "g25-2-2.6.1-2", morePoints: ["g25-2-2.5-1"],
        extra: [["我喜欢吃鱼。", "Me gusta comer pescado.", "I like eating fish."], ["这条鱼很大。", "Este pescado es muy grande.", "This fish is very big."], ["你吃肉吗？", "¿Comes carne?", "Do you eat meat?"]] },
      { title: { es: "En el centro comercial", en: "At the mall" }, words: "商场 手表 裤子 送 花", point: "g25-2-6.3.7-1", morePoints: ["g25-2-2.7.6-1"],
        extra: [["商场里有很多衣服。", "En el centro comercial hay mucha ropa.", "There is a lot of clothing in the mall."], ["这条裤子很便宜。", "Estos pantalones son muy baratos.", "These trousers are very cheap."], ["我花了很多钱。", "Gasté mucho dinero.", "I spent a lot of money."]] },
    ],
    dialogue: [
      ["A", "你想买什么颜色的裤子？", "¿De qué color quieres los pantalones?", "What colour trousers do you want?"],
      ["B", "我想要黑色的。", "Quiero unos negros.", "I want black ones."],
      ["A", "这条怎么样？", "¿Qué tal estos?", "How about this pair?"],
      ["B", "很好，多少钱？", "Muy bien, ¿cuánto cuestan?", "Very nice, how much are they?"],
      ["A", "一百块。", "Cien yuanes.", "One hundred yuan."],
      ["B", "好，我买这条，明天再看手表。", "Bien, me llevo estos y mañana miro los relojes.", "OK, I will take these and look at the watches tomorrow."],
    ],
    reading: { topic: "daily", emoji: "🛍️", title: { zh: "去商场", es: "Al centro comercial", en: "A trip to the mall" }, summary: { es: "De compras con mamá.", en: "Shopping with Mom." },
      sentences: [["今天我和妈妈去商场。", "Hoy voy con mi mamá al centro comercial.", "Today Mom and I go to the mall."], ["商场里有好多人。", "En el centro comercial hay muchísima gente.", "There are a great many people in the mall."], ["我想买一条黑色的裤子。", "Quiero comprar unos pantalones negros.", "I want to buy a pair of black trousers."], ["妈妈想给奶奶买一块手表。", "Mi mamá quiere comprarle un reloj a mi abuela.", "Mom wants to buy Grandma a watch."], ["我们喝了一杯奶茶，也点了一包红茶。", "Tomamos un té con leche y también pedimos un paquete de té rojo.", "We had a milk tea and also ordered a pack of black tea."], ["我花了很多钱，也很高兴。", "Gasté mucho dinero y también estoy contenta.", "I spent a lot of money and I am happy too."], ["妈妈送给我一个白色的包。", "Mi mamá me regala un bolso blanco.", "Mom gives me a white bag."]] },
  },
];
