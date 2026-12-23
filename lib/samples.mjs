// Localize only built-in examples. The server applies access rules before sending posts.
const variants = {
  "en-US": {
    brief: [
      "Turn a rough idea into a product brief",
      "Product design",
      "I want to build an app that helps people read regularly. Act as my product manager. Ask me three questions, one at a time. Then write a short product brief for the first release.",
      "Let’s start with the reader.\n\n**1. Who would benefit most from this app?**\n\nThink of the last time someone put a book down. What got in the way?\n\n- **Getting started.** They keep buying books but rarely open one.\n- **Picking up where they left off.** After a few days, they lose the thread.\n- **Remembering what they read.** They finish a book and forget the details.\n\nPick the closest match or tell me about a time this happened to you.",
      "The second one. I read on the subway, and by Monday I forget where I left off.",
      "**2. What would help you get back into the book?**\n\nA page number, a one-sentence recap, or a question to revisit?",
      "A one-sentence recap.",
      "**3. How much time do you have before your stop?**",
      "Ten seconds at most. I’d like to dictate the recap.",
      "### Product brief · Pick up where you left off\n\n**Readers** People who read on their commute.\n\n1. Hold to record a short recap. Release to transcribe it.\n2. Show the last recap when the app opens.\n3. Tap the recap to edit or delete it.",
    ],
    writing: [
      "Make your writing sound like you",
      "Writing",
      "Keep my voice and replace vague adjectives. Explain each edit. “It was an unforgettable trip. I saw a beautiful sunset.”",
      "What did people around you do as the sun went down? A single action could replace both adjectives.",
    ],
    learn: [
      "Learn the event loop with the Feynman technique",
      "Learning",
      "Explain the event loop using a coffee shop. Ask me to teach each step back to you.",
      "A customer gets a number and the cashier takes the next order. Who lets the first customer know their coffee is ready?",
    ],
    sql: [
      "Design an order database from scratch",
      "Coding",
      "Design an order table for a bookstore. Write SQL and show what happens to old orders after a price change.",
      "Store the price at checkout.\n\n~~~sql\nCREATE TABLE order_lines (order_id INTEGER, book_id INTEGER, cents INTEGER, quantity INTEGER);\n~~~\nRead historical prices from the order lines.",
    ],
    story: [
      "Storyboard a rainy afternoon",
      "Creative",
      "Describe a café on a rainy day in three fixed shots. Include light, subject, and sound.",
      "1. Cool light outside. Water drips from umbrellas.\n2. Warm light catches steam as the grinder stops.\n3. The door chimes as a silhouette enters.",
    ],
    interview: [
      "Practice a front-end interview",
      "Coding",
      "Ask me one React interview question at a time. Follow up based on my answer.",
      "What happens when you use array indexes as keys in a sortable list?",
    ],
  },
  es: {
    brief: [
      "De una idea a un plan de producto",
      "Diseño",
      "Quiero crear una app para leer con regularidad. Hazme tres preguntas, una por una, y luego redacta un plan breve para la primera versión.",
      "Empecemos por el lector.\n\n**1. ¿Quién necesita más esta app?**\n\n- Quien compra libros pero nunca empieza.\n- Quien pierde el hilo al interrumpir la lectura.\n- Quien olvida lo que ha leído.\n\nCuéntame una experiencia concreta.",
      "El segundo caso. Leo en el metro y el lunes ya no recuerdo dónde me quedé.",
      "**2. ¿Qué te ayudaría a retomar el libro?** ¿La página, un resumen o una pregunta?",
      "Un resumen de una frase.",
      "**3. ¿Cuánto tiempo tienes antes de bajar?**",
      "Diez segundos. Prefiero dictar.",
      "### Plan de producto\n\nPara quienes leen de camino al trabajo.\n\n1. Mantén pulsado para dictar un resumen.\n2. Al abrir la app, aparece el último resumen.\n3. Tócalo para editarlo o borrarlo.",
    ],
    writing: [
      "Escribe con tu propia voz",
      "Escritura",
      "Conserva mi voz y sustituye los adjetivos imprecisos. «Fue un viaje inolvidable. Vi un atardecer precioso».",
      "¿Qué hizo la gente a tu alrededor al ponerse el sol? Una acción concreta puede sustituir ambos adjetivos.",
    ],
    learn: [
      "Aprende con la técnica de Feynman",
      "Aprendizaje",
      "Explica el bucle de eventos con una cafetería. Pídeme que repita cada paso.",
      "Un cliente recibe un número. La cajera atiende a otra persona. ¿Quién avisa al cliente cuando su café está listo?",
    ],
    sql: [
      "Diseña una tabla de pedidos",
      "Programación",
      "Diseña una tabla de pedidos para una librería. ¿Qué pasa si cambia el precio?",
      "Guarda el precio de venta en cada línea del pedido.",
    ],
    story: [
      "Tres planos de un día lluvioso",
      "Creatividad",
      "Describe una cafetería en tres planos fijos con luz y sonido.",
      "1. Luz fría y paraguas que gotean.\n2. Vapor dorado y un molinillo que se apaga.\n3. Una silueta a contraluz y una campanilla.",
    ],
    interview: [
      "Practica una entrevista de frontend",
      "Programación",
      "Hazme una pregunta de React a la vez.",
      "¿Qué pasa si usas el índice como clave en una lista que se puede reordenar?",
    ],
  },
  fr: {
    brief: [
      "Transformer une idée en fiche produit",
      "Conception",
      "Je veux créer une application pour lire régulièrement. Pose-moi trois questions, une à la fois, puis rédige une fiche pour la première version.",
      "Commençons par le lecteur.\n\n**1. Qui a le plus besoin de cette application ?**\n\n- Les personnes qui achètent des livres sans les ouvrir.\n- Celles qui perdent le fil après une pause.\n- Celles qui oublient ce qu’elles ont lu.\n\nRaconte-moi une expérience personnelle.",
      "Le deuxième cas. Je lis dans le métro et le lundi, je ne sais plus où j’en étais.",
      "**2. Quel repère serait le plus utile ?** Une page, un résumé ou une question ?",
      "Un résumé en une phrase.",
      "**3. Combien de temps as-tu avant de descendre ?**",
      "Dix secondes. Je préfère dicter.",
      "### Fiche produit\n\nPour les lecteurs dans les transports.\n\n1. Maintenir le bouton pour dicter un résumé.\n2. Afficher le dernier résumé au démarrage.\n3. Le toucher pour le modifier ou le supprimer.",
    ],
    writing: [
      "Retrouver sa voix à l’écrit",
      "Écriture",
      "Garde mon style et remplace les adjectifs vagues. « Un voyage inoubliable. Un magnifique coucher de soleil. »",
      "Que faisaient les gens autour de toi ? Une action précise peut remplacer les deux adjectifs.",
    ],
    learn: [
      "Apprendre avec la méthode Feynman",
      "Apprentissage",
      "Explique la boucle événementielle à partir d’un café. Demande-moi de reformuler chaque étape.",
      "Un client reçoit un numéro. La caisse passe au suivant. Qui prévient le premier client quand son café est prêt ?",
    ],
    sql: [
      "Concevoir une table de commandes",
      "Programmation",
      "Conçois une table de commandes pour une librairie. Que se passe-t-il si les prix changent ?",
      "Enregistre le prix de vente sur chaque ligne de commande.",
    ],
    story: [
      "Trois plans pour un jour de pluie",
      "Création",
      "Décris un café sous la pluie en trois plans fixes avec lumière et son.",
      "1. Lumière froide et parapluies qui gouttent.\n2. Vapeur dorée et moulin qui se tait.\n3. Silhouette à contre-jour et clochette.",
    ],
    interview: [
      "Préparer un entretien front-end",
      "Programmation",
      "Pose-moi une question React à la fois.",
      "Que se passe-t-il si on utilise les indices comme clés dans une liste que l’on peut trier ?",
    ],
  },
};
export function localExample(post, locale) {
  if (locale === "zh-CN") return post;
  const entries = Object.hasOwn(variants, locale)
    ? variants[locale]
    : variants["en-US"];
  if (!Object.hasOwn(entries, post.id)) return post;
  const [title, tag, ...lines] = entries[post.id];
  return {
    ...post,
    title,
    tag,
    messages: post.messages.map((m, i) => ({ ...m, text: lines[i] })),
  };
}
