/**
 * Authoring data for HSK 2, units 1-4. Chinese is written here; tokens, pinyin and ids are built by
 * hsk2-course.mjs. Every line is [hanzi, Spanish, English]. All of it is review: "pending".
 */

/** Grammar points taught in these units. `blank` is the word the cloze exercises hide. */
export const points = {
  "g25-2-2.7.1-1": {
    title: { es: "Adverbios de grado: 最", en: "Degree adverbs: 最" },
    explanation: {
      es: "最 va delante de un adjetivo o un verbo de gusto y marca el grado más alto: 最冷 es el más frío, 最爱 es lo que más amas. No lleva 很 delante.",
      en: "最 goes before an adjective or a verb of liking and marks the highest degree: 最冷 is the coldest, 最爱 is what you love most. Do not add 很 before it.",
    },
    patterns: ["最 + adjective / verb"],
    errors: [{ es: "Di 我最爱喝茶, no 我很最爱喝茶.", en: "Say 我最爱喝茶, not 我很最爱喝茶." }],
    blank: "最",
    examples: [
      ["我的手最冷。", "Mis manos son lo que más frío tiene.", "My hands are the coldest."],
      ["她的眼睛最漂亮。", "Sus ojos son lo más bonito.", "Her eyes are the prettiest."],
      ["我最爱喝茶。", "Lo que más me gusta es el té.", "Tea is what I love most."],
    ],
  },
  "g25-2-2.7.5-1": {
    title: { es: "别: no hagas algo", en: "别: don't do something" },
    explanation: {
      es: "别 + verbo pide que alguien no haga algo, o que deje de hacerlo. Es más suave que 不要 y muy habitual al hablar.",
      en: "别 + verb asks someone not to do something, or to stop. It is softer than 不要 and very common in speech.",
    },
    patterns: ["别 + verb"],
    errors: [{ es: "No uses 不 para una orden: di 别喝, no 不喝.", en: "Do not use 不 for a command: say 别喝, not 不喝." }],
    blank: "别",
    examples: [
      ["别喝冷水。", "No bebas agua fría.", "Don't drink cold water."],
      ["别忙了，休息一下。", "Deja de ajetrearte y descansa un momento.", "Stop rushing around and rest a moment."],
      ["孩子别说话。", "Niños, no hablen.", "Kids, don't talk."],
    ],
  },
  "g25-2-2.7.4-1": {
    title: { es: "经常: con frecuencia", en: "经常: often" },
    explanation: {
      es: "经常 va delante del verbo e indica que algo ocurre a menudo. El orden es sujeto + 经常 + verbo.",
      en: "经常 goes before the verb and says something happens often. The order is subject + 经常 + verb.",
    },
    patterns: ["subject + 经常 + verb"],
    errors: [{ es: "No lo pongas al final: 我去医院经常 es incorrecto.", en: "Do not put it at the end: 我去医院经常 is wrong." }],
    blank: "经常",
    examples: [
      ["我经常十点睡觉。", "Suelo acostarme a las diez.", "I often go to bed at ten."],
      ["他经常去医院。", "Va al hospital con frecuencia.", "He often goes to the hospital."],
      ["妈妈经常给我做饭。", "Mi mamá me cocina con frecuencia.", "Mom often cooks for me."],
    ],
  },
  "g25-2-2.7.2-1": {
    title: { es: "一起: juntos", en: "一起: together" },
    explanation: {
      es: "一起 va delante del verbo y significa que varias personas hacen algo juntas: 我们一起运动.",
      en: "一起 goes before the verb and means several people do something together: 我们一起运动.",
    },
    patterns: ["subject + 一起 + verb"],
    errors: [{ es: "Ponlo antes del verbo, no después: 我们运动一起 no se dice.", en: "Put it before the verb, not after: 我们运动一起 is not said." }],
    blank: "一起",
    examples: [
      ["我们一起运动。", "Hacemos ejercicio juntos.", "We exercise together."],
      ["我和朋友一起跑步。", "Corro con mi amigo.", "I run together with my friend."],
      ["你们一起去吗？", "¿Van juntos?", "Are you going together?"],
    ],
  },
  "g25-2-6.3.4-1": {
    title: { es: "Comparar con 比", en: "Comparing with 比" },
    explanation: {
      es: "A比B + adjetivo compara dos cosas: A es más… que B. No se pone 很 delante del adjetivo: 他比我高, no 他比我很高.",
      en: "A比B + adjective compares two things: A is more … than B. Do not put 很 before the adjective: 他比我高, not 他比我很高.",
    },
    patterns: ["A + 比 + B + adjective"],
    errors: [{ es: "No uses 很 con 比: 他比我很高 es incorrecto.", en: "Do not use 很 with 比: 他比我很高 is wrong." }],
    blank: "比",
    examples: [
      ["我的个子比他高。", "Soy más alto que él.", "I am taller than he is."],
      ["足球比篮球便宜。", "El balón de fútbol es más barato que el de baloncesto.", "A football is cheaper than a basketball."],
      ["今天比昨天冷。", "Hoy hace más frío que ayer.", "Today is colder than yesterday."],
    ],
  },
  "g25-2-5.4.3-1": {
    title: { es: "Complemento de estado con 得", en: "State complement with 得" },
    explanation: {
      es: "Verbo + 得 + adjetivo dice cómo se hace la acción: 他游得很快 significa «nada muy rápido». Si el verbo lleva objeto, se repite el verbo: 我写字写得不好.",
      en: "Verb + 得 + adjective says how the action is done: 他游得很快 means he swims fast. If the verb has an object, the verb repeats: 我写字写得不好.",
    },
    patterns: ["verb + 得 + adjective", "verb + object + verb + 得 + adjective"],
    errors: [{ es: "No pongas el adjetivo sin 得: 他游很快 es incorrecto.", en: "Do not drop 得: 他游很快 is wrong." }],
    blank: "得",
    examples: [
      ["他游得很快。", "Nada muy rápido.", "He swims fast."],
      ["她画得很好。", "Dibuja muy bien.", "She draws very well."],
      ["我写字写得不好。", "No escribo bien los caracteres.", "I do not write characters well."],
    ],
  },
  "g25-2-7.1.2-1": {
    title: { es: "Experiencia con 过", en: "Experience with 过" },
    explanation: {
      es: "Verbo + 过 dice que ya has hecho algo alguna vez. La negación es 没 + verbo + 过: 我没学过游泳.",
      en: "Verb + 过 says you have done something at least once. The negative is 没 + verb + 过: 我没学过游泳.",
    },
    patterns: ["verb + 过", "没 + verb + 过"],
    errors: [{ es: "Para negar usa 没, no 不: 我不去过 es incorrecto.", en: "Negate with 没, not 不: 我不去过 is wrong." }],
    blank: "过",
    examples: [
      ["我去过北京。", "He estado en Pekín.", "I have been to Beijing."],
      ["你吃过饺子吗？", "¿Has comido empanadillas alguna vez?", "Have you ever eaten dumplings?"],
      ["我没学过游泳。", "Nunca he aprendido a nadar.", "I have never learned to swim."],
    ],
  },
  "g25-2-2.8.1-1": {
    title: { es: "从: desde", en: "从: from" },
    explanation: {
      es: "从 + lugar o tiempo marca el punto de partida: 我从学校回家. Va delante del verbo.",
      en: "从 + place or time marks the starting point: 我从学校回家. It goes before the verb.",
    },
    patterns: ["从 + place / time + verb"],
    errors: [{ es: "No lo pongas después del verbo: 我回家从学校 es incorrecto.", en: "Do not put it after the verb: 我回家从学校 is wrong." }],
    blank: "从",
    examples: [
      ["我从学校回家。", "Vuelvo a casa desde la escuela.", "I go home from school."],
      ["她从中国来。", "Ella viene de China.", "She comes from China."],
      ["我们从早上八点上课。", "Tenemos clase desde las ocho de la mañana.", "We have class from eight in the morning."],
    ],
  },
  "g25-2-2.8.2-1": {
    title: { es: "往: hacia", en: "往: toward" },
    explanation: {
      es: "往 + dirección + verbo indica hacia dónde se va: 往左走. Se usa mucho para dar indicaciones.",
      en: "往 + direction + verb says where you go toward: 往左走. It is common in directions.",
    },
    patterns: ["往 + direction + verb"],
    errors: [{ es: "No uses 在 para la dirección: 在左走 es incorrecto.", en: "Do not use 在 for direction: 在左走 is wrong." }],
    blank: "往",
    examples: [
      ["往左走，学校在右边。", "Gira a la izquierda; la escuela está a la derecha.", "Go left; the school is on the right."],
      ["往前走，商店在前面。", "Sigue recto; la tienda está delante.", "Go straight; the shop is ahead."],
      ["请往这边坐。", "Siéntese por aquí, por favor.", "Please sit over this way."],
    ],
  },
  "g25-2-5.4.2-1": {
    title: { es: "Verbo + 来 / 去", en: "Verb + 来 / 去" },
    explanation: {
      es: "来 y 去 detrás de un verbo dicen la dirección del movimiento: 来 hacia quien habla, 去 alejándose. 进来 es entrar hacia aquí, 出去 es salir hacia allá.",
      en: "来 and 去 after a verb give the direction of movement: 来 toward the speaker, 去 away. 进来 is come in, 出去 is go out.",
    },
    patterns: ["verb + 来", "verb + 去"],
    errors: [{ es: "Elige según donde estás: si hablas desde dentro, 进来 y 出去.", en: "Choose by where you are: speaking from inside, 进来 and 出去." }],
    blank: "来",
    examples: [
      ["老师进来了。", "El profesor entró.", "The teacher came in."],
      ["我们出去吧。", "Salgamos.", "Let's go out."],
      ["朋友进来了，我出去了。", "Mi amigo entró y yo salí.", "My friend came in and I went out."],
    ],
  },
  "g25-2-2.8.2-2": {
    title: { es: "从……到……", en: "从 … 到 …" },
    explanation: {
      es: "从 A 到 B marca el principio y el final: 从我家到学校 es desde mi casa hasta la escuela. Sirve para lugares y para tiempos.",
      en: "从 A 到 B marks a start and an end: 从我家到学校 is from my home to school. It works for places and for times.",
    },
    patterns: ["从 + A + 到 + B"],
    errors: [{ es: "No olvides 到: 从我家学校很近 es incorrecto.", en: "Do not drop 到: 从我家学校很近 is wrong." }],
    blank: "到",
    examples: [
      ["从我家到学校很近。", "De mi casa a la escuela hay poca distancia.", "It is close from my home to school."],
      ["从这儿到火车站很远。", "De aquí a la estación hay mucha distancia.", "It is far from here to the station."],
      ["从星期一到星期五我上班。", "Trabajo de lunes a viernes.", "I work from Monday to Friday."],
    ],
  },
  "g25-2-6.4.4-1": {
    title: { es: "一……就……", en: "一 … 就 …" },
    explanation: {
      es: "一 + verbo, 就 + verbo dice que una acción sigue a otra enseguida: 一到车站就给你打电话 es llamo apenas llego.",
      en: "一 + verb, 就 + verb says one action follows another at once: 一到车站就给你打电话 is I call as soon as I arrive.",
    },
    patterns: ["一 + verb 1, 就 + verb 2"],
    errors: [{ es: "No quites 就: 我一到车站给你打电话 suena incompleto.", en: "Do not drop 就: 我一到车站给你打电话 sounds unfinished." }],
    blank: "就",
    examples: [
      ["我一到车站就给你打电话。", "Apenas llegue a la estación, te llamo.", "I will call you as soon as I reach the station."],
      ["他一下课就回家。", "En cuanto termina la clase, se va a casa.", "He goes home as soon as class ends."],
      ["我一起床就喝水。", "Apenas me levanto, bebo agua.", "I drink water as soon as I get up."],
    ],
  },
  "g25-2-2.7.3-1": {
    title: { es: "已经 y 快要", en: "已经 and 快要" },
    explanation: {
      es: "已经 va delante del verbo y dice que algo ya pasó. 快要 … 了 dice que algo está a punto de pasar.",
      en: "已经 goes before the verb and says something has already happened. 快要 … 了 says something is about to happen.",
    },
    patterns: ["已经 + verb (+ 了)", "快要 + verb + 了"],
    errors: [{ es: "快要 pide 了 al final: 我们快要到酒店 queda incompleto.", en: "快要 asks for 了 at the end: 我们快要到酒店 sounds unfinished." }],
    blank: "已经",
    examples: [
      ["我已经买了机票。", "Ya compré el billete de avión.", "I have already bought the plane ticket."],
      ["我们快要到酒店了。", "Casi llegamos al hotel.", "We are about to reach the hotel."],
      ["他已经去旅游了。", "Ya se fue de viaje.", "He has already gone traveling."],
    ],
  },
  "g25-2-6.4.1-1": {
    title: { es: "(是)……还是……", en: "(是) … 还是 …" },
    explanation: {
      es: "还是 une dos opciones en una pregunta: 你坐火车还是坐飞机？ Se responde con una de las dos, sin 吗.",
      en: "还是 joins two options in a question: 你坐火车还是坐飞机？ You answer with one of them, with no 吗.",
    },
    patterns: ["A 还是 B?"],
    errors: [{ es: "No añadas 吗: 你坐火车还是坐飞机吗 es incorrecto.", en: "Do not add 吗: 你坐火车还是坐飞机吗 is wrong." }],
    blank: "还是",
    examples: [
      ["你坐火车还是坐飞机？", "¿Vas en tren o en avión?", "Are you taking the train or the plane?"],
      ["你去中国还是去外国？", "¿Vas a China o al extranjero?", "Are you going to China or abroad?"],
      ["你要门票还是要机票？", "¿Quieres la entrada o el billete de avión?", "Do you want the admission ticket or the plane ticket?"],
    ],
  },
};

export const units = [
  {
    n: 1, icon: "💪", title: { es: "El cuerpo y la salud", en: "The body and health" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "En chino se dice 头疼 (la cabeza duele) y 我累了 (estoy cansado) sin verbo 'tener'. Para pedir que alguien pare, 别 + verbo es lo más natural.", en: "Chinese says 头疼 (the head hurts) and 我累了 (I am tired) with no verb for 'have'. To ask someone to stop, 别 + verb is the natural way." } },
    lessons: [
      { title: { es: "Partes del cuerpo", en: "Parts of the body" }, words: "身体 手 头 眼睛 最", point: "g25-2-2.7.1-1",
        extra: [["我的身体很好。", "Estoy sano.", "My health is good."], ["他的眼睛很大。", "Sus ojos son grandes.", "His eyes are big."]] },
      { title: { es: "Cuando algo duele", en: "When something hurts" }, words: "疼 药 药店 舒服 别", point: "g25-2-2.7.5-1",
        extra: [["我头疼，想吃药。", "Me duele la cabeza y quiero tomar medicina.", "My head hurts; I want to take medicine."], ["药店在医院前面。", "La farmacia está delante del hospital.", "The pharmacy is in front of the hospital."], ["这里很舒服。", "Aquí se está a gusto.", "It is comfortable here."]] },
      { title: { es: "Cansancio y limpieza", en: "Tiredness and washing" }, words: "累 坏 洗 洗手间 经常", point: "g25-2-2.7.4-1",
        extra: [["我今天很累。", "Hoy estoy muy cansado.", "I am very tired today."], ["洗手间在哪儿？", "¿Dónde está el baño?", "Where is the restroom?"], ["我的手机坏了。", "Mi celular se descompuso.", "My phone is broken."]] },
      { title: { es: "Descansar", en: "Resting" }, words: "床 笑 个子 动 一会儿",
        note: { title: { es: "一会儿: un ratito", en: "一会儿: a little while" }, body: { es: "一会儿 va detrás del verbo y dice que la acción dura poco: 睡一会儿 es dormir un rato.", en: "一会儿 goes after the verb and says the action lasts a short time: 睡一会儿 is sleep for a while." }, pattern: "verb + 一会儿" },
        extra: [["我的床很大。", "Mi cama es grande.", "My bed is big."], ["他笑了。", "Él sonrió.", "He smiled."], ["弟弟的个子很高。", "Mi hermano menor es muy alto.", "My little brother is very tall."], ["别动，等一会儿。", "No te muevas; espera un momento.", "Don't move; wait a moment."], ["我睡了一会儿。", "Dormí un rato.", "I slept for a while."]] },
    ],
    dialogue: [
      ["A", "你怎么了？", "¿Qué te pasa?", "What's wrong?"],
      ["B", "我头疼，身体不舒服。", "Me duele la cabeza y no me siento bien.", "My head hurts and I don't feel well."],
      ["A", "你去医院了吗？", "¿Fuiste al hospital?", "Did you go to the hospital?"],
      ["B", "没有，我想睡一会儿。", "No, quiero dormir un rato.", "No, I want to sleep for a while."],
      ["A", "好，别动，我给你买药。", "Bien, no te muevas; te compro medicina.", "OK, don't move; I'll buy you medicine."],
    ],
    reading: { topic: "daily", emoji: "💪", title: { zh: "我的身体", es: "Mi cuerpo", en: "My body" }, summary: { es: "Un día de poca energía.", en: "A low-energy day." },
      sentences: [["我叫李明，今天我很累。", "Me llamo Li Ming y hoy estoy muy cansado.", "My name is Li Ming and I am very tired today."], ["我的头很疼，眼睛也不舒服。", "Me duele mucho la cabeza y los ojos también están mal.", "My head hurts a lot and my eyes feel bad too."], ["妈妈说：别动，你睡一会儿。", "Mi mamá dice: no te muevas, duerme un rato.", "Mom says: don't move, sleep for a while."], ["我在床上睡了一会儿。", "Dormí un rato en la cama.", "I slept for a while in bed."], ["妈妈去药店给我买药。", "Mi mamá va a la farmacia a comprarme medicina.", "Mom goes to the pharmacy to buy me medicine."], ["我吃了药，身体舒服多了。", "Tomé la medicina y mi cuerpo está mucho mejor.", "I took the medicine and my body feels much better."], ["我笑了，妈妈也笑了。", "Yo sonreí y mi mamá también sonrió.", "I smiled and Mom smiled too."], ["她说：别太累，你要经常洗手。", "Ella dice: no te canses demasiado y lávate las manos con frecuencia.", "She says: don't get too tired, and wash your hands often."]] },
  },
  {
    n: 2, icon: "⚽", title: { es: "Deporte y aficiones", en: "Sports and hobbies" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "跳舞 y 游泳 son verbo + objeto: por eso se dice 我写字写得不好. 打 sirve para deportes de pelota (打篮球) y 踢 para fútbol (踢足球).", en: "跳舞 and 游泳 are verb + object, which is why we say 我写字写得不好. 打 is for ball sports (打篮球) and 踢 for football (踢足球)." } },
    lessons: [
      { title: { es: "Hacer ejercicio", en: "Exercising" }, words: "运动 爱好 跑步 跑 一起", point: "g25-2-2.7.2-1",
        extra: [["我的爱好是运动。", "Mi afición es el deporte.", "My hobby is exercise."], ["他在跑步。", "Él está corriendo.", "He is running."]] },
      { title: { es: "Deportes de pelota", en: "Ball sports" }, words: "球 篮球 足球 踢 打", point: "g25-2-6.3.4-1",
        extra: [["我爱踢足球。", "Me encanta jugar al fútbol.", "I love playing football."], ["他们在打篮球。", "Ellos están jugando al baloncesto.", "They are playing basketball."], ["弟弟有一个球。", "Mi hermano menor tiene una pelota.", "My little brother has a ball."]] },
      { title: { es: "Nadar, bailar y dibujar", en: "Swimming, dancing and drawing" }, words: "游泳 游 跳舞 画 得 快", point: "g25-2-5.4.3-1",
        extra: [["我会游泳。", "Sé nadar.", "I can swim."], ["妈妈喜欢跳舞。", "A mi mamá le gusta bailar.", "Mom likes dancing."], ["他在画画。", "Él está dibujando.", "He is drawing."]] },
      { title: { es: "Divertirse", en: "Having fun" }, words: "快乐 有意思 没意思 慢 过", point: "g25-2-7.1.2-1",
        extra: [["这个电影很有意思。", "Esta película es muy entretenida.", "This movie is a lot of fun."], ["那本书没意思。", "Ese libro es aburrido.", "That book is boring."], ["他走得很慢。", "Camina muy despacio.", "He walks very slowly."], ["我们很快乐。", "Somos muy felices.", "We are very happy."]] },
    ],
    dialogue: [
      ["A", "你有什么爱好？", "¿Qué aficiones tienes?", "What hobbies do you have?"],
      ["B", "我喜欢运动，我经常踢足球。", "Me gusta el deporte y juego al fútbol con frecuencia.", "I like sports and often play football."],
      ["A", "你踢得好吗？", "¿Juegas bien?", "Do you play well?"],
      ["B", "踢得不太好，很有意思。", "No juego muy bien, pero es muy divertido.", "I don't play very well, but it's fun."],
    ],
    reading: { topic: "daily", emoji: "⚽", title: { zh: "我的爱好", es: "Mi afición", en: "My hobby" }, summary: { es: "Deporte con amigos.", en: "Sports with friends." },
      sentences: [["我叫王兰，我的爱好是运动。", "Me llamo Wang Lan y mi afición es el deporte.", "My name is Wang Lan and my hobby is exercise."], ["我喜欢游泳，也喜欢跑步。", "Me gusta nadar y también correr.", "I like swimming and running too."], ["我游得很快，也画得很好。", "Nado muy rápido y también dibujo muy bien.", "I swim fast and I draw very well too."], ["我哥哥爱踢足球，他踢得很好。", "A mi hermano mayor le encanta el fútbol y juega muy bien.", "My older brother loves football and plays very well."], ["他的个子比我高，跑得也比我快。", "Es más alto que yo y también corre más rápido.", "He is taller than I am and runs faster too."], ["我们经常一起打篮球。", "Con frecuencia jugamos juntos al baloncesto.", "We often play basketball together."], ["打球的时候，我们都很快乐。", "Cuando jugamos a la pelota, todos somos felices.", "When we play ball, we are all happy."], ["运动很有意思，我爱运动。", "El deporte es muy divertido y me encanta.", "Sports are fun and I love them."]] },
  },
  {
    n: 3, icon: "🏙️", title: { es: "La ciudad y las direcciones", en: "The city and directions" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para indicar el camino se combinan 往 + dirección + 走 y los lugares con 在. 离 mide la distancia entre dos sitios: 学校离我家很近.", en: "To give directions combine 往 + direction + 走 with 在 for places. 离 measures the distance between two places: 学校离我家很近." } },
    lessons: [
      { title: { es: "El camino y la puerta", en: "The road and the door" }, words: "路 路上 门 门口 从", point: "g25-2-2.8.1-1",
        extra: [["路上很冷。", "En el camino hace frío.", "It is cold on the road."], ["门口有一个人。", "Hay una persona en la puerta.", "There is someone at the door."], ["我在路上看见了老师。", "Vi al profesor en el camino.", "I saw the teacher on the way."]] },
      { title: { es: "Izquierda y derecha", en: "Left and right" }, words: "左 右 左边 右边 往", point: "g25-2-2.8.2-1",
        extra: [["我的左手很疼。", "Me duele mucho la mano izquierda.", "My left hand hurts a lot."], ["门在左边。", "La puerta está a la izquierda.", "The door is on the left."], ["医院在右边。", "El hospital está a la derecha.", "The hospital is on the right."]] },
      { title: { es: "Dentro y fuera", en: "Inside and outside" }, words: "旁边 里面 外面 上面 进来 出去", point: "g25-2-5.4.2-1",
        extra: [["商店在饭店旁边。", "La tienda está al lado del restaurante.", "The shop is next to the restaurant."], ["房间里面有一个人。", "Hay una persona dentro de la habitación.", "There is someone inside the room."], ["外面很冷，请进来。", "Afuera hace frío; pase, por favor.", "It is cold outside; please come in."], ["书在桌子上面。", "El libro está encima de la mesa.", "The book is on top of the table."]] },
      { title: { es: "Cerca y lejos", en: "Near and far" }, words: "楼 离 近 远", point: "g25-2-2.8.2-2",
        extra: [["我家在五楼。", "Vivo en el quinto piso.", "My home is on the fifth floor."], ["学校离我家很近。", "La escuela está muy cerca de mi casa.", "The school is very close to my home."]] },
    ],
    dialogue: [
      ["A", "请问，医院在哪儿？", "Disculpa, ¿dónde está el hospital?", "Excuse me, where is the hospital?"],
      ["B", "往左走，就在商店旁边。", "Gira a la izquierda; está justo al lado de la tienda.", "Go left; it is right next to the shop."],
      ["A", "离这里远吗？", "¿Está lejos de aquí?", "Is it far from here?"],
      ["B", "不远，很近。", "No, está muy cerca.", "Not far, very close."],
    ],
    reading: { topic: "daily", emoji: "🏙️", title: { zh: "我家的路", es: "El camino de mi casa", en: "The way home" }, summary: { es: "De casa a la escuela.", en: "From home to school." },
      sentences: [["我家在学校旁边。", "Mi casa está al lado de la escuela.", "My home is next to the school."], ["从我家到学校很近。", "De mi casa a la escuela hay poca distancia.", "It is close from my home to school."], ["从我家往左走，就是学校。", "Desde mi casa, gira a la izquierda y ahí está la escuela.", "From my home, go left and there is the school."], ["学校的门口有一个商店。", "En la puerta de la escuela hay una tienda.", "There is a shop at the school door."], ["商店在门口的右边。", "La tienda está a la derecha de la puerta.", "The shop is on the right of the door."], ["学校里面有很多学生。", "Dentro de la escuela hay muchos estudiantes.", "There are many students inside the school."], ["我经常在路上看见老师。", "Con frecuencia veo al profesor en el camino.", "I often see the teacher on the way."], ["老师说：进来吧，外面很冷。", "El profesor dice: pasa, afuera hace frío.", "The teacher says: come in, it is cold outside."]] },
  },
  {
    n: 4, icon: "✈️", title: { es: "Viajes y transporte", en: "Travel and transport" },
    talk: { title: { es: "Nota de uso", en: "A note on usage" }, body: { es: "Para elegir entre dos medios se usa 还是: 坐地铁还是打车？ Con 已经 se habla de lo ya hecho y con 快要 … 了 de lo que está por pasar.", en: "To choose between two means use 还是: 坐地铁还是打车？ 已经 speaks of what is done and 快要 … 了 of what is about to happen." } },
    lessons: [
      { title: { es: "Estaciones y aeropuertos", en: "Stations and airports" }, words: "车站 地铁 公交车 机场", point: "g25-2-6.4.4-1",
        extra: [["我坐公交车去学校。", "Voy a la escuela en autobús.", "I take the bus to school."], ["地铁很快。", "El metro es rápido.", "The subway is fast."], ["机场离这儿很远。", "El aeropuerto está muy lejos de aquí.", "The airport is far from here."]] },
      { title: { es: "Billetes y hoteles", en: "Tickets and hotels" }, words: "机票 飞 酒店 旅游 快要 已经", point: "g25-2-2.7.3-1",
        extra: [["飞机飞得很快。", "El avión vuela muy rápido.", "The plane flies very fast."], ["我想去北京旅游。", "Quiero viajar a Pekín.", "I want to travel to Beijing."], ["酒店在机场旁边。", "El hotel está al lado del aeropuerto.", "The hotel is next to the airport."]] },
      { title: { es: "Entradas y el extranjero", en: "Tickets and going abroad" }, words: "票 门票 出国 外国 还是", point: "g25-2-6.4.1-1",
        extra: [["我想买票。", "Quiero comprar un billete.", "I want to buy a ticket."], ["这里的门票很贵。", "Aquí las entradas son muy caras.", "Admission tickets here are expensive."], ["他想出国。", "Él quiere ir al extranjero.", "He wants to go abroad."]] },
      { title: { es: "Moverse por la ciudad", en: "Getting around town" }, words: "打车 走路 站 出门",
        note: { title: { es: "Medios de transporte", en: "Means of transport" }, body: { es: "打车 (tomar un taxi) y 走路 (caminar) ya incluyen el verbo: no añadas otro. Con 坐 se nombra el vehículo: 坐地铁.", en: "打车 (take a taxi) and 走路 (walk) already contain the verb: do not add another. With 坐 you name the vehicle: 坐地铁." }, pattern: "打车 / 走路 / 坐 + vehicle" },
        extra: [["我们打车去机场吧。", "Vayamos al aeropuerto en taxi.", "Let's take a taxi to the airport."], ["我经常走路去学校。", "Con frecuencia voy a la escuela a pie.", "I often walk to school."], ["他站在门口。", "Él está de pie en la puerta.", "He is standing at the door."], ["我早上七点出门。", "Salgo de casa a las siete de la mañana.", "I leave home at seven in the morning."], ["地铁站离这儿很近。", "La estación de metro está muy cerca de aquí.", "The subway station is very close to here."]] },
    ],
    dialogue: [
      ["A", "你坐什么去机场？", "¿En qué vas al aeropuerto?", "How are you getting to the airport?"],
      ["B", "我打车去，你呢？", "Voy en taxi, ¿y tú?", "I'm taking a taxi, and you?"],
      ["A", "我坐地铁。你什么时候出门？", "Yo voy en metro. ¿A qué hora sales?", "I'm taking the subway. When do you leave?"],
      ["B", "下午两点。", "A las dos de la tarde.", "At two in the afternoon."],
    ],
    reading: { topic: "travel", emoji: "✈️", title: { zh: "去北京旅游", es: "Un viaje a Pekín", en: "A trip to Beijing" }, summary: { es: "Preparar un viaje.", en: "Getting ready for a trip." },
      sentences: [["我想去北京旅游。", "Quiero viajar a Pekín.", "I want to travel to Beijing."], ["我已经买了机票。", "Ya compré el billete de avión.", "I have already bought the plane ticket."], ["我家离机场很远，我想打车去。", "Mi casa está lejos del aeropuerto y quiero ir en taxi.", "My home is far from the airport and I want to take a taxi."], ["下午两点我出门，坐地铁去机场。", "Salgo a las dos de la tarde y voy al aeropuerto en metro.", "I leave at two in the afternoon and take the subway to the airport."], ["我想在北京看朋友，也想去商店买东西。", "Quiero ver a mis amigos en Pekín y también ir de compras.", "I want to see friends in Beijing and go shopping too."], ["那儿的门票不太贵。", "Allí las entradas no son muy caras.", "Admission tickets there are not too expensive."], ["我很快乐，我想快点儿去北京。", "Estoy muy contento y quiero llegar pronto a Pekín.", "I am very happy and want to get to Beijing soon."]] },
  },
];
