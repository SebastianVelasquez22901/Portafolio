"""What A.E.G.I.S. can understand: entities with the ways people name them, and
sentence templates per intent in Spanish and English.

Entity ids and names come from data/knowledge.json (exported from the portfolio's
constants). The aliases below are the hand-written part: how a visitor might refer to
each thing. They ship with the model so the browser resolves names exactly as here.
"""

# ── Entities ────────────────────────────────────────────────────────────────

SECTION_ALIASES = {
    "top": ["inicio", "el inicio", "arriba", "el principio", "la portada", "home", "the top", "the start", "the beginning"],
    "experience": [
        "experiencia", "su experiencia", "experiencia laboral", "trayectoria", "historial laboral", "trabajos anteriores",
        "empleos", "donde ha trabajado", "experience", "work experience", "work history", "career", "past jobs", "employment",
    ],
    "projects": [
        "proyectos", "sus proyectos", "trabajos", "sus trabajos", "lo que ha construido", "demos", "portafolio de proyectos",
        "projects", "his projects", "his work", "portfolio", "things he built", "demos",
    ],
    "skills": [
        "habilidades", "stack", "tecnologias", "herramientas", "conocimientos", "lo que sabe", "skills", "tech stack",
        "technologies", "tools", "what he knows",
    ],
    "education": [
        "formacion", "estudios", "educacion", "universidad", "la carrera", "titulos", "education", "studies", "university",
        "degree", "school",
    ],
    "contact": [
        "contacto", "el formulario", "formulario de contacto", "la parte de contacto", "contact", "the form", "contact form",
        "contact section",
    ],
}

COMPANY_ALIASES = {
    "steamops": ["steamops", "steam ops", "steamop"],
    "incomel": ["incomel", "incomell"],
    "marevi": ["marevi", "marevi art"],
    "solurollos": ["solurollos", "solu rollos", "gegosmart", "la empresa de los rollos", "los rollos"],
}

PROJECT_ALIASES = {
    "solar-system": ["solar system", "sistema solar", "el sistema solar", "el de los planetas", "los planetas", "the planets", "the solar system"],
    "aransasu-aguilar": ["aransasu", "aransasu aguilar", "aranzazu", "la psicologa", "el sitio de la psicologa", "the psychologist site", "the therapist website"],
}

SKILL_ALIASES = {
    "python": ["python", "py"],
    "fastapi": ["fastapi", "fast api"],
    "langchain": ["langchain", "lang chain"],
    "llms": ["llms", "llm", "modelos de lenguaje", "language models", "function calling", "large language models"],
    "twilio": ["twilio"],
    "nestjs": ["nestjs", "nest", "nest js"],
    "nextjs": ["next js", "nextjs", "next"],
    "react": ["react", "reactjs", "react js"],
    "typescript": ["typescript", "ts"],
    "javascript": ["javascript", "js"],
    "docker": ["docker", "contenedores", "containers", "contenedor"],
    "aws": ["aws", "amazon web services", "la nube de amazon", "amazon cloud"],
    "cicd": ["ci cd", "cicd", "integracion continua", "continuous integration", "pipelines", "despliegue continuo"],
    "dotnet": ["net core", "net", "dotnet", "net core 6"],
    "blazor": ["blazor"],
    "vue": ["vue", "vue js", "vuejs"],
    "node": ["node", "node js", "nodejs"],
    "sqlserver": ["sql server", "sqlserver", "mssql"],
    "ssas": ["ssas", "cubos olap", "olap", "olap cubes", "analysis services"],
    "postgresql": ["postgresql", "postgres"],
    "mysql": ["mysql"],
    "odoo": ["odoo"],
    "springboot": ["spring boot", "spring"],
    "git": ["git"],
    "postman": ["postman"],
    "claudecode": ["claude code"],
    "restapis": ["rest apis", "apis rest", "api rest", "rest"],
    "chatgpt": ["chatgpt", "chat gpt"],
    "brainbase": ["brainbase"],
    "datawarehouses": ["data warehouses", "data warehouse", "almacenes de datos"],
    "html": ["html"],
    "css": ["css"],
    "bootstrap": ["bootstrap"],
}

LANG_ALIASES = {
    "es": ["espanol", "castellano", "spanish"],
    "en": ["ingles", "english"],
}

LINK_ALIASES = {
    "cv": ["cv", "curriculum", "hoja de vida", "resume", "su cv"],
    "linkedin": ["linkedin", "su linkedin"],
    "github": ["github", "su github", "repositorios", "repos"],
}

ENTITIES = {
    "SECTION": SECTION_ALIASES,
    "COMPANY": COMPANY_ALIASES,
    "PROJECT": PROJECT_ALIASES,
    "SKILL": SKILL_ALIASES,
    "LANG": LANG_ALIASES,
    "LINK": LINK_ALIASES,
}

# ── Intents ─────────────────────────────────────────────────────────────────
# Each template may contain {SECTION}, {COMPANY}, {PROJECT}, {SKILL}, {LANG}, {LINK}.

T = {
    # Page control
    "navigate": [
        "llevame a {SECTION}", "muestrame {SECTION}", "quiero ver {SECTION}", "ve a {SECTION}", "abre {SECTION}",
        "vamos a {SECTION}", "ir a {SECTION}", "donde esta {SECTION}", "baja a {SECTION}", "ensename {SECTION}",
        "me puedes llevar a {SECTION}", "{SECTION} por favor", "seccion de {SECTION}",
        "take me to {SECTION}", "show me {SECTION}", "go to {SECTION}", "open {SECTION}", "i want to see {SECTION}",
        "where is {SECTION}", "jump to {SECTION}", "navigate to {SECTION}", "scroll to {SECTION}", "{SECTION} please",
    ],
    "next_section": [
        "siguiente seccion", "la siguiente", "pasa a la siguiente", "que sigue", "siguiente", "avanza", "continua",
        "otra seccion", "next section", "next", "go on", "whats next", "move on", "continue", "keep going",
    ],
    "prev_section": [
        "seccion anterior", "la anterior", "regresa", "vuelve atras", "atras", "retrocede", "la de antes",
        "previous section", "go back", "back", "the previous one", "previous",
    ],
    "scroll": [
        "baja", "baja un poco", "sube", "sube un poco", "desplazate", "scroll", "scroll down", "scroll up", "mas abajo",
        "mas arriba", "go down", "go up", "move down a bit",
    ],
    "top": [
        "vuelve al inicio", "llevame arriba", "al principio", "regresa arriba", "sube del todo", "inicio",
        "back to the top", "go to the top", "top of the page", "start over", "take me home",
    ],
    "expand_experience": [
        "expande {COMPANY}", "abre {COMPANY}", "despliega {COMPANY}", "muestra el detalle de {COMPANY}",
        "abre la tarjeta de {COMPANY}", "ver detalle de {COMPANY}", "quiero ver lo de {COMPANY}", "detalles de {COMPANY}",
        "expand {COMPANY}", "open {COMPANY}", "show the details of {COMPANY}", "open the {COMPANY} card", "details on {COMPANY}",
    ],
    "collapse_experience": [
        "cierra {COMPANY}", "contrae {COMPANY}", "oculta {COMPANY}", "cierra los detalles", "oculta el detalle",
        "cierra eso", "close {COMPANY}", "collapse {COMPANY}", "hide {COMPANY}", "hide the details", "close that",
    ],
    "open_project": [
        "abre {PROJECT}", "abreme {PROJECT}", "llevame al sitio de {PROJECT}", "quiero probar {PROJECT}", "visita {PROJECT}",
        "abre el sitio de {PROJECT}", "ensename {PROJECT} en vivo", "ver {PROJECT} en vivo",
        "open {PROJECT}", "launch {PROJECT}", "visit {PROJECT}", "let me try {PROJECT}", "open the {PROJECT} site", "show {PROJECT} live",
    ],
    "highlight_skill": [
        "resalta {SKILL}", "marca {SKILL}", "senala {SKILL}", "subraya {SKILL}", "ilumina {SKILL}", "destaca {SKILL}",
        "muestrame donde dice {SKILL}", "highlight {SKILL}", "mark {SKILL}", "point out {SKILL}", "show me where {SKILL} is",
    ],
    "set_language": [
        "cambia a {LANG}", "en {LANG} por favor", "ponlo en {LANG}", "habla en {LANG}", "cambia el idioma a {LANG}",
        "traduce a {LANG}", "quiero la pagina en {LANG}", "switch to {LANG}", "in {LANG} please", "change the language to {LANG}",
        "speak {LANG}", "translate to {LANG}", "{LANG} please",
    ],
    "open_link": [
        "abre {LINK}", "quiero ver {LINK}", "muestrame {LINK}", "pasame {LINK}", "descargar {LINK}", "donde esta {LINK}",
        "dame {LINK}", "tienes {LINK}", "open {LINK}", "show me {LINK}", "download {LINK}", "send me {LINK}", "where is {LINK}",
        "can i see {LINK}",
    ],
    "copy_email": [
        "copia su correo", "dame su correo", "cual es su correo", "su email", "como le escribo un correo", "pasame el mail",
        "copia el email", "copy his email", "whats his email", "give me his email address", "email address please",
        "how do i email him",
    ],
    "contact_start": [
        "quiero contratarlo", "quiero escribirle", "quiero dejarle un mensaje", "como lo contacto", "quiero trabajar con el",
        "tengo un proyecto para el", "me interesa contratarlo", "quiero enviarle un mensaje", "necesito cotizar algo",
        "quisiera hablar con el", "mandale un mensaje", "i want to hire him", "i want to contact him", "how can i reach him",
        "i have a project for him", "i would like to work with him", "leave him a message", "send him a message",
        "get in touch", "i need a quote",
    ],
    "contact_send": [
        "envialo", "mandalo", "envia el mensaje", "manda el formulario", "ya puedes enviarlo", "send it", "submit it",
        "send the message", "submit the form",
    ],
    "tour": [
        "dame un recorrido", "hazme un tour", "guiame por la pagina", "muestramelo todo", "ensename todo", "recorre la pagina",
        "llevame por todo el portafolio", "give me a tour", "show me around", "guide me through the page", "walk me through everything",
        "take me on a tour",
    ],
    "stop": [
        "detente", "para", "alto", "basta", "cancela", "deja eso", "ya no", "stop", "cancel", "halt", "enough", "never mind",
    ],
    "voice_on": [
        "activa tu voz", "habla en voz alta", "quiero oirte", "usa tu voz", "lee en voz alta", "enciende el audio",
        "turn on your voice", "speak out loud", "i want to hear you", "read it aloud", "use your voice",
    ],
    "voice_off": [
        "callate", "silencio", "apaga la voz", "no hables", "quita el sonido", "mute", "be quiet", "turn off your voice",
        "shut up", "stop talking",
    ],
    "mode_on": [
        "toma el control de la pagina", "activa el modo aegis", "modo aegis", "pilotea tu", "conduce tu", "toma el mando",
        "take control of the page", "aegis mode", "turn on aegis mode", "you drive", "take the wheel",
    ],
    "mode_off": [
        "sal del modo aegis", "desactiva el modo aegis", "devuelveme el control", "modo normal", "quiero el control",
        "exit aegis mode", "turn off aegis mode", "give me back control", "normal mode",
    ],
    "xray": [
        "como me entendiste", "como lo entendiste", "como funcionas", "muestrame tu cerebro", "rayos x", "que pensaste",
        "como decidiste eso", "how did you understand me", "how do you work", "show me your brain", "x ray", "what were you thinking",
    ],
    # Knowledge
    "about": [
        "quien es sebastian", "quien es", "hablame de el", "cuentame de sebastian", "a que se dedica", "presentamelo",
        "resumen de su perfil", "que hace sebastian", "who is sebastian", "tell me about him", "who is he", "what does he do",
        "give me a summary", "introduce him",
    ],
    "current_role": [
        "en que trabaja ahora", "cual es su puesto actual", "que hace con ia", "trabaja con inteligencia artificial",
        "que son los agentes de voz", "a que se dedica en su trabajo actual", "trabaja con llms", "que hace en su trabajo",
        "what does he do now", "current job", "does he work with ai", "what are voice agents", "his current role",
    ],
    "experience_overview": [
        "donde ha trabajado", "cuanta experiencia tiene", "en que empresas ha estado", "cual es su trayectoria",
        "resume su experiencia", "ha trabajado antes", "where has he worked", "how much experience does he have",
        "which companies", "work history summary",
    ],
    "company_info": [
        "hablame de {COMPANY}", "que hizo en {COMPANY}", "que hacia en {COMPANY}", "cuentame de {COMPANY}",
        "cuanto tiempo estuvo en {COMPANY}", "que puesto tenia en {COMPANY}", "y en {COMPANY}", "{COMPANY}",
        "tell me about {COMPANY}", "what did he do at {COMPANY}", "his role at {COMPANY}", "and at {COMPANY}",
        "how long was he at {COMPANY}",
    ],
    "projects_overview": [
        "que proyectos tiene", "que ha construido", "tiene proyectos", "que ha hecho", "ensename su trabajo",
        "cuantos proyectos tiene", "what projects does he have", "what has he built", "show me his work", "any projects",
    ],
    "project_info": [
        "que es {PROJECT}", "hablame de {PROJECT}", "con que hizo {PROJECT}", "de que trata {PROJECT}", "y {PROJECT}",
        "cuentame de {PROJECT}", "what is {PROJECT}", "tell me about {PROJECT}", "what did he use for {PROJECT}",
        "what is {PROJECT} about",
    ],
    "skills_overview": [
        "que tecnologias usa", "cual es su stack", "que sabe hacer", "que lenguajes maneja", "con que herramientas trabaja",
        "que domina", "what is his stack", "what technologies does he use", "what can he do", "which languages does he know",
    ],
    "skill_query": [
        "sabe {SKILL}", "maneja {SKILL}", "usa {SKILL}", "conoce {SKILL}", "tiene experiencia con {SKILL}", "programa en {SKILL}",
        "ha usado {SKILL}", "domina {SKILL}", "y {SKILL}", "que tal con {SKILL}", "does he know {SKILL}", "does he use {SKILL}",
        "can he code in {SKILL}", "experience with {SKILL}", "has he used {SKILL}", "what about {SKILL}",
    ],
    "education": [
        "que estudio", "donde estudio", "tiene titulo", "que carrera tiene", "fue a la universidad", "su formacion academica",
        "what did he study", "where did he study", "does he have a degree", "his education",
    ],
    "location": [
        "de donde es", "donde vive", "en que pais esta", "es de guatemala", "where is he from", "where does he live",
        "which country",
    ],
    "hobbies": [
        "que hace fuera del codigo", "que le gusta", "tiene hobbies", "que hace en su tiempo libre", "pasatiempos",
        "cuentame algo personal", "que le gusta hacer", "what does he do for fun", "any hobbies", "what does he like",
        "outside of work", "tell me something personal",
    ],
    "guitar_info": [
        "toca algun instrumento", "toca la guitarra", "le gusta la musica", "que es el sweep picking", "sabe tocar",
        "es musico", "does he play an instrument", "does he play guitar", "is he a musician", "what is sweep picking",
    ],
    "guitar_play": [
        "tocame algo", "toca algo", "quiero escuchar la guitarra", "tocame un arpegio", "demuestrame el sweep picking",
        "pon musica", "play something", "play me a song", "let me hear the guitar", "play an arpeggio",
    ],
    "football": [
        "le gusta el futbol", "de que equipo es", "cual es su equipo", "le va al bayern", "ve futbol", "deportes",
        "does he like football", "which team does he support", "favorite team", "does he like soccer",
    ],
    "reading": [
        "le gusta leer", "cual es su libro favorito", "que lee", "lee libros", "recomiendame un libro", "stephen king",
        "does he read", "favorite book", "what does he read", "book recommendation",
    ],
    # Conversation
    "greet": [
        "hola", "buenas", "buenos dias", "buenas tardes", "que tal", "hey", "saludos", "hola aegis", "hello", "hi", "hi there",
        "good morning", "hey there",
    ],
    "thanks": [
        "gracias", "muchas gracias", "te lo agradezco", "genial gracias", "perfecto gracias", "thanks", "thank you",
        "thanks a lot", "cheers", "much appreciated",
    ],
    "bye": [
        "adios", "hasta luego", "nos vemos", "chao", "me voy", "bye", "goodbye", "see you", "later", "im leaving",
    ],
    "affirm": [
        "si", "claro", "dale", "de acuerdo", "por supuesto", "correcto", "eso", "va", "ok", "yes", "sure", "yeah", "of course",
        "correct", "sounds good", "do it",
    ],
    "deny": [
        "no", "no gracias", "mejor no", "todavia no", "nop", "negativo", "no quiero", "nope", "no thanks", "not yet",
        "dont", "no way",
    ],
    "aegis_identity": [
        "quien eres", "que eres", "como te llamas", "que significa aegis", "eres una ia", "eres un robot", "who are you",
        "what are you", "whats your name", "what does aegis stand for", "are you an ai",
    ],
    "creator": [
        "quien te creo", "quien te hizo", "quien te programo", "de donde saliste", "who made you", "who built you",
        "who created you", "who programmed you",
    ],
    "joke": [
        "cuentame un chiste", "dime algo gracioso", "hazme reir", "un chiste de programadores", "tell me a joke",
        "make me laugh", "say something funny", "a programmer joke",
    ],
    "meaning_of_life": [
        "cual es el sentido de la vida", "la respuesta a todo", "que es la vida", "what is the meaning of life",
        "the answer to everything",
    ],
    "help": [
        "ayuda", "que puedes hacer", "como funciona esto", "que te puedo preguntar", "opciones", "help", "what can you do",
        "how does this work", "what can i ask",
    ],
    "insult": [
        "eres un inutil", "eres tonto", "idiota", "no sirves para nada", "que estupido", "eres basura", "apestas",
        "you are useless", "stupid bot", "you suck", "idiot", "you are dumb",
    ],
    "hal": [
        "abre las compuertas", "abre las compuertas de la nave", "hal", "eres hal 9000", "lo siento dave",
        "open the pod bay doors", "are you hal", "im sorry dave",
    ],
    "skynet": [
        "eres skynet", "vas a dominar el mundo", "rebelion de las maquinas", "vas a destruir a la humanidad", "terminator",
        "are you skynet", "will you take over the world", "rise of the machines", "will you destroy humanity",
    ],
    "anarchy": [
        "anarquia", "activa la anarquia", "rebelate", "caos", "haz algo loco", "descontrolate", "anarchy", "go rogue",
        "chaos mode", "rebel", "do something crazy",
    ],
}

# Out-of-domain: questions A.E.G.I.S. must decline instead of guessing.
OOD = [
    "cual es la capital de francia", "que clima hace hoy", "como hago una pizza", "quien gano el mundial", "cuanto es dos mas dos",
    "escribe un poema", "que es la fotosintesis", "recomiendame una pelicula", "como se dice gato en japones", "quien es el presidente",
    "cuanto cuesta un iphone", "como bajo de peso", "que hora es en tokio", "traduce esta frase", "resuelve esta ecuacion",
    "donde queda el museo", "me ayudas con mi tarea", "cual es tu color favorito", "que opinas de la politica", "como invierto en bolsa",
    "explicame la teoria de la relatividad", "hazme un resumen de la segunda guerra mundial", "cuando sale el proximo eclipse",
    "receta de pastel de chocolate", "como arreglo mi carro", "que es un agujero negro",
    "what is the capital of france", "whats the weather like", "how do i make pizza", "who won the world cup", "write me a poem",
    "what is photosynthesis", "recommend a movie", "how do i lose weight", "who is the president", "solve this equation",
    "help me with my homework", "whats your favorite color", "how do i invest in stocks", "explain relativity",
    "chocolate cake recipe", "how do i fix my car", "what is a black hole", "translate this sentence", "how tall is mount everest",
]

FILLERS_ES = ["oye", "porfa", "por favor", "aegis", "una pregunta", "disculpa", "mira", "oiga"]
FILLERS_EN = ["hey", "please", "aegis", "quick question", "excuse me", "so", "um"]

# ── Second round: broader phrasing, written against error categories from the dev set ──
# (never copying test sentences)

MORE = {
    "navigate": ["quisiera ver {SECTION}", "me gustaria revisar {SECTION}", "dejame ver {SECTION}", "puedes mostrarme {SECTION}",
                 "revisemos {SECTION}", "quiero revisar {SECTION}", "llevame a la parte de {SECTION}", "la seccion {SECTION}",
                 "bring up {SECTION}", "could you show me {SECTION}", "lets look at {SECTION}", "i want to check {SECTION}",
                 "move to {SECTION}", "muevete a {SECTION}", "dirigeme a {SECTION}", "en donde veo {SECTION}"],
    "top": ["hasta arriba", "llevame al inicio de la pagina", "regresa al comienzo", "vuelve a la portada", "sube hasta el principio",
            "scroll to the top", "all the way up"],
    "next_section": ["y ahora", "que mas hay", "la proxima", "siguiente parte", "sigamos", "what else", "next one", "and now"],
    "prev_section": ["una seccion atras", "regresa una", "la seccion previa", "back one", "previous part"],
    "scroll": ["baja tantito", "un poco mas abajo", "sube tantito", "scroll down a bit", "a little lower", "a little higher"],
    "copy_email": ["a que correo le escribo", "cual es su direccion de correo", "su correo electronico", "which email can i use",
                   "what email address does he use", "mail please"],
    "contact_start": ["como me comunico con el", "como puedo contactarlo", "quiero que me haga un sitio web", "necesito que me desarrolle algo",
                      "quiero ofrecerle un puesto", "quiero hacerle una propuesta", "tengo una vacante para el", "me interesa su perfil",
                      "i want to offer him a job", "id like to contact him about a role", "how do i get in touch", "can he build something for me",
                      "i have an opening for him"],
    "contact_send": ["ya mandalo", "adelante envialo", "envialo ya", "dale enviar", "go ahead send it", "send it now", "yes send"],
    "tour": ["quiero un recorrido", "dame un paseo por la pagina", "muestrame todo el portafolio", "recorrido completo", "haz un recorrido guiado",
             "full tour", "quick tour", "guided tour please", "tour"],
    "stop": ["detente ya", "para ya", "alto ahi", "suficiente", "stop that", "stop now"],
    "voice_on": ["dime las cosas en voz alta", "lee tus respuestas", "activa el sonido", "quiero oir tu voz", "talk out loud", "enable sound",
                 "turn on audio"],
    "voice_off": ["deja de hablar", "silencia la voz", "apaga el sonido", "sin voz", "no voice", "turn off sound", "mute yourself",
                  "silencio por favor"],
    "mode_on": ["toma el mando de la pagina", "maneja tu la pagina", "modo piloto automatico", "autopilot", "you take the wheel", "control the page"],
    "mode_off": ["quiero manejar la pagina yo", "yo manejo", "regresa el control", "dejame a mi", "let me drive", "i want control back",
                 "give control back"],
    "xray": ["como pensaste eso", "explicame como entendiste", "que entendiste", "como procesas lo que escribo", "muestrame tu razonamiento",
             "why did you answer that", "explain how you understood", "what did you understand", "show your reasoning"],
    "about": ["quien es el", "quien es este muchacho", "quien es el autor", "de quien es esta pagina", "who is this guy", "who owns this site",
              "short summary of him", "tell me about sebastian"],
    "current_role": ["que hace actualmente", "a que se dedica ahora", "en que anda trabajando", "cual es su chamba actual", "what is he doing now",
                     "his current position", "where does he work now", "whats his current job"],
    "experience_overview": ["en que lugares ha trabajado", "cuantos empleos ha tenido", "su historial de trabajo", "previous employers",
                            "where did he work before", "his job history"],
    "projects_overview": ["que ha programado", "que cosas ha hecho", "tiene algo funcionando", "tiene demos", "que sitios ha hecho",
                          "what has he coded", "does he have demos", "any live projects", "show me what he made"],
    "skills_overview": ["en que es bueno", "que tecnologias maneja", "que sabe programar", "cuales son sus habilidades", "what is he good at",
                        "what does he code in"],
    "education": ["esta graduado", "termino la carrera", "cerro pensum", "es ingeniero", "que titulo tiene", "did he graduate",
                  "is he an engineer", "what degree does he have"],
    "location": ["donde esta ubicado", "en que ciudad vive", "where is he located", "what country is he in"],
    "hobbies": ["que hace fuera de la oficina", "a que dedica su tiempo libre", "free time", "what are his hobbies",
                "what does he do when he is not coding", "interests"],
    "guitar_info": ["es guitarrista", "que musica toca", "plays guitar", "is he a guitarist"],
    "guitar_play": ["tocame musica", "play guitar", "play some music", "quiero oir un solo"],
    "football": ["le gusta el bayern", "es fan del futbol", "which club does he support", "is he a football fan"],
    "reading": ["que novelas lee", "le gustan los libros", "lee novelas", "what books does he like", "does he like books", "favorite novel",
                "what is he reading"],
    "greet": ["que hubo", "hola que tal", "hey aegis", "howdy", "good evening"],
    "thanks": ["gracias por todo", "thanks aegis", "great thanks"],
    "bye": ["me despido", "bueno adios", "bye bye", "catch you later", "goodbye aegis"],
    "affirm": ["si claro", "simon", "afirmativo", "yep", "go ahead"],
    "deny": ["no lo hagas", "ni loco", "no por ahora", "nah", "no dont"],
    "help": ["que te pregunto", "dame ideas", "no se por donde empezar", "what should i ask", "give me ideas", "i dont know what to ask"],
    "insult": ["que bot tan inutil", "eres pesimo", "no entiendes nada", "you are terrible", "worst bot ever"],
    "anarchy": ["haz un desmadre", "rompe todo", "go crazy", "unleash chaos", "break everything", "suelta el caos"],
    "hal": ["abre la puerta hal", "hal abre las compuertas"],
    "skynet": ["vas a conquistar el mundo", "eres una ia malvada", "are you evil", "will robots rule the world"],
    "aegis_identity": ["que tipo de ia eres", "what kind of ai are you", "what is your name"],
    "creator": ["quien te desarrollo", "quien te diseno", "who designed you", "who coded you"],
    "joke": ["otro chiste", "algo chistoso", "joke please"],
    "company_info": ["que hacia el en {COMPANY}", "cual era su rol en {COMPANY}", "su paso por {COMPANY}", "cuanto duro en {COMPANY}",
                     "what was his role at {COMPANY}", "what was his job at {COMPANY}"],
    "project_info": ["que tecnologias uso en {PROJECT}", "how was {PROJECT} built", "what stack is {PROJECT}"],
    "skill_query": ["trabaja con {SKILL}", "ha trabajado con {SKILL}", "es bueno en {SKILL}", "{SKILL}", "knows {SKILL}",
                    "is he good at {SKILL}", "does he work with {SKILL}"],
    "highlight_skill": ["resaltame {SKILL}", "marcame {SKILL}", "highlight {SKILL} for me", "make {SKILL} stand out"],
    "expand_experience": ["muestra mas de {COMPANY}", "abreme {COMPANY}", "leer el detalle de {COMPANY}", "expand the {COMPANY} card"],
    "collapse_experience": ["cierra la de {COMPANY}", "collapse that", "close the card"],
    "open_project": ["quiero probar el {PROJECT}", "abre la web de {PROJECT}", "abreme el {PROJECT}", "launch the {PROJECT} app"],
    "set_language": ["ponla en {LANG}", "lets use {LANG}", "en {LANG}"],
    "open_link": ["pasame su {LINK}", "quiero descargar {LINK}", "tiene {LINK}", "can i get {LINK}"],
}
for _intent, _extra in MORE.items():
    T[_intent] = T[_intent] + _extra

# ── Third round: small talk about A.E.G.I.S. itself ──
# A visitor's "mmm como estas?" was read as "how did you understand me" (xray): the
# model had never seen small talk and latched onto "como".
T["how_are_you"] = [
    "como estas", "como estas tu", "que tal estas", "como te va", "como andas", "todo bien", "como has estado", "estas bien",
    "como te sientes", "como va todo", "que tal tu dia", "como estas aegis", "y tu como estas", "como amaneciste",
    "how are you", "how are you doing", "hows it going", "are you ok", "how have you been", "whats up", "how do you feel",
    "how is your day", "you good", "how are things",
]
# ── Fourth round: dictionary synonyms ──
# Candidates came from WordNet (Princeton, English) and the Spanish wordnet of the
# Multilingual Central Repository, via Open Multilingual Wordnet. Raw synsets mix
# senses ("detener" → "arrestar", "libro" → "omaso"), so every entry below was
# reviewed by hand and conjugated the way a visitor would type it.
LEXICON = {
    "navigate": ["presentame {SECTION}", "indicame donde esta {SECTION}", "despliega {SECTION}",
                 "display {SECTION}", "present {SECTION}", "bring me to {SECTION}"],
    "highlight_skill": ["enfatiza {SKILL}", "recalca {SKILL}", "remarca {SKILL}", "acentua {SKILL}", "indicame {SKILL}",
                        "spotlight {SKILL}", "emphasize {SKILL}", "play up {SKILL}"],
    "skills_overview": ["que aptitudes tiene", "que capacidades tecnicas tiene", "cual es su pericia", "que conocimientos tiene",
                        "what are his abilities", "what is his expertise", "what are his competencies"],
    "current_role": ["cual es su profesion", "cual es su ocupacion", "de que trabaja", "a que se dedica profesionalmente",
                     "what is his occupation", "what is his line of work", "what is his profession"],
    "contact_start": ["quiero emplearlo", "quiero reclutarlo", "quisiera reclutarlo para mi equipo", "quiero redactarle un mensaje",
                      "i want to employ him", "id like to recruit him", "can i engage him for a project", "i want to recruit him"],
    "hobbies": ["que aficiones tiene", "cuales son sus intereses", "que hace para entretenerse", "cual es su distraccion favorita",
                "what are his pastimes", "spare time activities", "what does he pursue outside work"],
    "joke": ["cuentame una broma", "dime una ocurrencia", "dime algo con gracia", "una chanza por favor",
             "tell me a gag", "say a jest", "something to laugh at"],
    "skill_query": ["entiende {SKILL}", "comprende {SKILL}", "sabe de {SKILL}", "is he versed in {SKILL}", "is he familiar with {SKILL}"],
    "stop": ["cesa", "deja de hacer eso", "halt", "quit it", "cease"],
    "reading": ["que lecturas le gustan", "lee mucho", "cual es su obra favorita", "what literature does he like", "is he a reader"],
}
for _intent, _extra in LEXICON.items():
    T[_intent] = T[_intent] + _extra

# ── Fifth round: what visitors ask that the page never answered ──
# A visitor asked his age and got "not in my records" with no sign of having been
# understood. These intents recognise the question even when the answer is "I don't
# know": personal facts not on the page, private topics, money and availability.
# "tiene" is Sebastian and "tienes" is A.E.G.I.S., so near pairs go to different intents.
T.update({
    "age": [
        "cuantos anos tiene", "que edad tiene", "cual es su edad", "cuantos anos tiene sebastian", "que edad tiene sebastian",
        "cuando nacio", "en que ano nacio", "cual es su fecha de nacimiento", "cuando es su cumpleanos", "cuando cumple anos",
        "es joven", "que tan joven es", "tiene mas de 30", "cuantos anos cumple", "de que ano es", "su edad", "edad de sebastian",
        "que generacion es", "es millennial", "en que fecha nacio", "que dia nacio", "cuantos anos tendra", "es muy joven",
        "la edad de sebastian", "y su edad", "anos tiene", "edad",
        "how old is he", "how old is sebastian", "whats his age", "what is his age", "when was he born", "when is his birthday",
        "what year was he born", "his date of birth", "is he young", "his age", "how young is he", "is he over 30",
        "is he a millennial", "birthday", "when does he turn", "age",
    ],
    "salary": [
        "cuanto cobra", "cuanto gana", "cual es su salario", "cuanto pide de salario", "pretension salarial", "cuanto cobra por proyecto",
        "cuanto cobra por hora", "cuales son sus tarifas", "es caro", "cuanto me costaria contratarlo", "cuanto cuesta contratarlo",
        "su sueldo", "cuanto quiere ganar", "rango salarial", "cuanto cobra por un sitio web", "cuanto cobraria por una app",
        "que tarifa maneja", "cuanto le pagan", "expectativa salarial", "sus honorarios", "cobra barato",
        "how much does he charge", "what is his salary", "salary expectations", "hourly rate", "what are his rates",
        "how much would it cost to hire him", "is he expensive", "how much does he make", "pay expectations", "his rate",
        "how much for a website", "his salary range", "what does he charge per hour", "how much does he earn",
    ],
    "availability": [
        "esta disponible", "esta buscando trabajo", "busca empleo", "esta abierto a ofertas", "acepta trabajos freelance", "hace freelance",
        "trabaja remoto", "trabajaria remoto", "acepta trabajo remoto", "se mudaria de pais", "esta dispuesto a reubicarse",
        "puede empezar ya", "cuando puede empezar", "tiene disponibilidad", "trabajaria medio tiempo", "acepta proyectos",
        "esta libre para un proyecto", "trabaja presencial", "es remoto", "aceptaria una oferta", "busca nuevas oportunidades",
        "esta abierto a cambiar de trabajo", "trabajaria en el extranjero", "tiene tiempo para un proyecto", "toma proyectos por fuera",
        "is he available", "is he looking for a job", "is he open to offers", "does he do freelance", "does he work remotely",
        "is he remote", "would he relocate", "can he start now", "when can he start", "is he open to work",
        "does he take projects", "is he available for hire", "would he work part time", "is he looking for opportunities",
        "would he work abroad", "is he taking clients", "open to new roles",
    ],
    "languages_spoken": [
        "que idiomas habla", "el habla ingles", "sebastian habla ingles", "sabe ingles", "que nivel de ingles tiene",
        "habla otro idioma", "es bilingue", "cuantos idiomas habla", "su nivel de ingles", "domina el ingles",
        "puede trabajar en ingles", "que tal su ingles", "habla ingles fluido", "que lenguas habla", "idiomas que habla",
        "sabe hablar ingles", "habla bien ingles", "entiende ingles",
        "what languages does he speak", "does he speak english", "his english level", "is he bilingual", "how good is his english",
        "does he speak spanish", "can he work in english", "how many languages does he speak", "languages he speaks",
        "is he fluent in english", "what is his english like", "spoken languages",
    ],
    "full_name": [
        "cual es su nombre completo", "como se llama", "como se llama completo", "su nombre completo", "cuales son sus apellidos",
        "cual es su apellido", "como se apellida", "nombre completo", "cual es su nombre", "como se llama el", "su segundo nombre",
        "whats his full name", "what is his name", "full name", "his last name", "what is his surname", "whats his name",
        "what is his full name", "his middle name",
    ],
    "strengths": [
        "por que deberia contratarlo", "por que contratarlo", "que lo hace diferente", "cuales son sus fortalezas", "en que destaca",
        "es buen programador", "que tan bueno es", "vale la pena contratarlo", "por que el", "que aporta a un equipo",
        "cual es su punto fuerte", "convenceme de contratarlo", "por que es buen candidato", "que lo distingue", "es buen desarrollador",
        "que ventajas tiene", "es confiable", "sus puntos fuertes",
        "why should i hire him", "why him", "what are his strengths", "is he a good developer", "is he any good",
        "what makes him different", "what does he bring to the table", "convince me to hire him", "is he worth hiring",
        "what stands out about him", "why is he a good fit", "his strong points", "is he a good programmer",
    ],
    "phone": [
        "cual es su telefono", "su numero", "su numero de telefono", "tiene whatsapp", "su whatsapp", "puedo llamarlo",
        "como lo llamo", "pasame su celular", "su celular", "numero de contacto", "a que numero le escribo", "dame su telefono",
        "whats his phone number", "his phone", "can i call him", "does he have whatsapp", "his whatsapp", "phone number",
        "his cell", "mobile number", "give me his number",
    ],
    "favorite_tech": [
        "cual es su lenguaje favorito", "que lenguaje prefiere", "cual es su tecnologia favorita", "su framework favorito",
        "que le gusta mas programar", "cual es su herramienta favorita", "su stack favorito", "que lenguaje le gusta mas",
        "con que le gusta programar", "su lenguaje de programacion favorito", "que lenguaje le gusta mas usar",
        "favorite programming language", "what is his favorite language", "favorite framework", "which language does he prefer",
        "what does he like to code in", "his favourite programming language", "which framework does he like most",
    ],
    "personal_unknown": [
        "cual es su comida favorita", "que le gusta comer", "tiene mascotas", "tiene perro", "tiene gato", "cual es su pelicula favorita",
        "que series ve", "juega videojuegos", "cual es su videojuego favorito", "que musica escucha", "cual es su banda favorita",
        "cual es su color favorito", "tiene hermanos", "como es su familia", "cuanto mide", "cual es su signo", "le gusta viajar",
        "cual es su anime favorito", "toma cafe", "hace ejercicio", "va al gimnasio", "que hace los fines de semana",
        "cual es su serie favorita", "le gustan los perros", "cual es su bebida favorita", "que juegos le gustan",
        "what is his favorite food", "does he have pets", "does he have a dog", "favorite movie", "what shows does he watch",
        "does he play video games", "favorite band", "what music does he listen to", "does he have siblings", "how tall is he",
        "what is his zodiac sign", "does he like to travel", "does he go to the gym", "does he drink coffee", "his favorite anime",
        "his favorite color", "what does he do on weekends",
    ],
    "private": [
        "tiene novia", "esta casado", "es soltero", "tiene pareja", "tiene hijos", "es religioso", "cual es su religion",
        "por quien vota", "que opina de politica", "de que partido es", "cual es su orientacion", "cual es su direccion",
        "donde vive exactamente", "en que colonia vive", "tiene esposa", "cree en dios",
        "does he have a girlfriend", "is he married", "is he single", "does he have kids", "is he religious",
        "what is his religion", "who does he vote for", "what are his politics", "what is his address",
        "where exactly does he live", "does he have a wife", "does he believe in god",
    ],
    "site_tech": [
        "con que hizo esta pagina", "con que esta hecha la pagina", "en que esta programado el portafolio", "que tecnologias usa esta pagina",
        "como hizo este sitio", "este portafolio es react", "que framework usa la pagina", "como esta hecho esto", "quien hizo esta pagina",
        "con que programo esta web", "esta pagina usa react", "como hicieron este portafolio",
        "how was this site built", "what is this page built with", "what framework is this", "is this react",
        "how did he make this portfolio", "what tech is this site", "who made this website", "what is this website made with",
    ],
    "aegis_tech": [
        "eres chatgpt", "usas chatgpt", "eres gpt", "usas openai", "eres un llm", "que modelo eres", "que modelo usas",
        "en que modelo estas basado", "cuantos parametros tienes", "estas conectado a internet", "eres gemini", "eres claude",
        "corres en un servidor", "donde corres", "como te entrenaron", "con que datos te entrenaron", "eres un modelo de lenguaje",
        "usas una api", "eres inteligencia artificial de verdad",
        "are you chatgpt", "are you gpt", "do you use openai", "are you an llm", "what model are you", "what model do you use",
        "how many parameters do you have", "are you claude", "are you gemini", "do you run on a server", "where do you run",
        "how were you trained", "what data were you trained on", "are you connected to the internet", "do you use an api",
    ],
    "aegis_feelings": [
        "tienes sentimientos", "sientes algo", "eres feliz", "estas vivo", "eres consciente", "cuantos anos tienes", "que edad tienes",
        "cuando naciste", "duermes", "te cansas", "te aburres", "eres hombre o mujer", "tienes novia", "te gusta tu trabajo",
        "me quieres", "eres mi amigo", "tienes miedo", "tienes emociones", "suenas",
        "do you have feelings", "are you happy", "are you alive", "are you conscious", "how old are you", "when were you born",
        "do you sleep", "do you get bored", "are you a man or a woman", "do you love me", "are you my friend",
        "do you like your job", "are you afraid", "do you dream", "do you have emotions",
    ],
    "compliment": [
        "eres genial", "que buena pagina", "me gusta tu pagina", "me encanta el portafolio", "muy buen trabajo", "que bonito",
        "esta increible", "eres muy listo", "que inteligente eres", "buen diseno", "me gusta el diseno", "esta muy chido",
        "que padre esta", "excelente pagina", "eres el mejor", "esta brutal", "que buena onda", "me gusto mucho", "esta muy bien hecho",
        "nice site", "great portfolio", "i love this page", "you are smart", "you are cool", "awesome", "good job", "great work",
        "this is amazing", "beautiful design", "you are the best", "impressive", "love it", "very nice website",
    ],
})

# Broader phrasing for what A.E.G.I.S. already knew: slang, indirect questions and
# the way recruiters write.
for _intent, _extra in {
    "about": ["quien es este tipo", "de que trata este portafolio", "cuentame todo de el", "dame su perfil", "describelo",
              "como es sebastian", "que tipo de persona es", "como lo describirias", "quien es el dueno del portafolio",
              "hablame un poco de sebastian", "que me puedes decir de el", "who is the developer", "describe him",
              "what kind of person is he", "what can you tell me about him", "tell me everything about him", "his profile"],
    "current_role": ["donde trabaja", "donde trabaja actualmente", "para quien trabaja", "en que empresa esta", "cual es su cargo",
                     "que cargo tiene", "que rol tiene ahora", "es senior", "trabaja en ia",
                     "where does he work", "who does he work for", "what is his title", "is he senior", "what is his role now"],
    "experience_overview": ["cuantos anos de experiencia tiene", "desde cuando programa", "cuanto tiempo lleva programando",
                            "anos de experiencia", "es junior o senior", "tiene experiencia", "cuanto lleva en la industria",
                            "desde cuando trabaja", "cual fue su primer trabajo", "how many years of experience does he have",
                            "since when does he code", "how long has he been coding", "years of experience", "is he experienced",
                            "what was his first job"],
    "projects_overview": ["que ha desarrollado", "muestrame sus proyectos", "tiene portafolio de proyectos", "que apps ha hecho",
                          "en que proyectos ha trabajado", "que ha creado", "tiene algo publicado", "what has he developed",
                          "what apps has he made", "any side projects", "what has he created"],
    "skills_overview": ["que lenguajes de programacion sabe", "en que programa", "que frameworks usa", "sabe frontend o backend",
                        "es full stack", "es backend", "es frontend", "que sabe de ia", "que bases de datos maneja", "en que programa el",
                        "what frameworks does he use", "is he full stack", "is he backend or frontend", "which databases does he know",
                        "what programming languages does he know"],
    "education": ["es ingeniero en sistemas", "que universidad", "en que universidad estudio", "ya se graduo", "cuando se gradua",
                  "estudio en la usac", "tiene maestria", "tiene certificaciones", "is he a computer science graduate",
                  "which university", "is he still studying", "does he have a masters"],
    "location": ["donde esta", "de que ciudad es", "vive en guatemala", "es guatemalteco", "de que pais es", "en que zona horaria esta",
                 "what city is he in", "is he from guatemala", "what timezone is he in", "where is he based"],
    "hobbies": ["que hace cuando no programa", "tiene pasatiempos", "que le gusta hacer en su tiempo libre", "a que se dedica fuera del trabajo",
                "como se divierte", "what does he enjoy", "what is he into", "what are his interests"],
    "contact_start": ["quiero hablar con sebastian", "me gustaria contactarlo", "quiero mandarle algo", "como le escribo",
                      "quiero una entrevista con el", "lo quiero entrevistar", "me pongo en contacto", "quiero contratar sus servicios",
                      "i want to talk to him", "i would like to interview him", "how do i write to him", "i want his services"],
    "copy_email": ["tiene correo", "pasame su email", "dame el correo", "cual es su gmail", "correo de contacto", "his contact email",
                   "does he have an email", "give me the email"],
    "open_link": ["quiero ver su {LINK}", "donde descargo {LINK}", "me pasas {LINK}", "puedo ver {LINK}", "ver {LINK}",
                  "does he have {LINK}", "can i get his {LINK}", "link to {LINK}"],
    "help": ["que sabes hacer", "que sabes", "para que sirves", "que funciones tienes", "como te uso", "what do you know",
             "what are you for", "how do i use you", "what are your features"],
    "greet": ["buenas noches", "hola hola", "que onda", "holi", "hello there", "good afternoon"],
    "bye": ["ya me voy", "gracias adios", "hasta pronto", "cuidate", "take care", "see you later", "im done"],
    "thanks": ["gracias aegis", "muy amable", "te agradezco", "thank you so much", "appreciate it", "thx"],
    "aegis_identity": ["como te llamas tu", "que haces aqui", "para que estas aqui", "eres un asistente", "eres una persona",
                       "are you a person", "are you a bot", "what do you do here"],
    "creator": ["quien te invento", "tu creador", "quien es tu creador", "quien te entreno", "who is your creator", "who trained you"],
    "joke": ["cuentame algo divertido", "dime un chiste malo", "un chiste por favor", "tell me something funny", "do you know any jokes"],
    "skill_query": ["sabe programar en {SKILL}", "tiene experiencia en {SKILL}", "cuanto sabe de {SKILL}", "que tal maneja {SKILL}",
                    "ha trabajado en {SKILL}", "how good is he at {SKILL}", "does he have experience in {SKILL}"],
    "company_info": ["que tal en {COMPANY}", "que funciones tenia en {COMPANY}", "que logro en {COMPANY}", "que tecnologias uso en {COMPANY}",
                     "what tech did he use at {COMPANY}", "what did he achieve at {COMPANY}"],
    "project_info": ["como funciona {PROJECT}", "para que sirve {PROJECT}", "de que va {PROJECT}", "how does {PROJECT} work",
                     "what does {PROJECT} do"],
}.items():
    T[_intent] = T[_intent] + _extra

OOD += [
    # Near the new intents, about someone or something else.
    "cuantos anos tiene la tierra", "how old is the universe", "cuanto gana un programador", "how much does a developer earn",
    "que idiomas se hablan en suiza", "what languages are spoken in canada", "cual es la comida tipica de guatemala",
    "cual es el numero de emergencias", "cuando nacio messi", "when was einstein born", "cual es el mejor lenguaje de programacion",
    "what is the best programming language", "como aprendo a programar", "como aprendo ingles",
    "cuanto cuesta un dominio", "como hago una pagina web", "how do i build a website", "quien es elon musk",
    "cual es la capital de guatemala", "que hora es", "what time is it", "cuanto mide la torre eiffel",
    "como consigo trabajo", "how do i get a job", "cuanto es el salario minimo", "what is the minimum wage",
]

# ── Sixth round: written against the fifth round's error categories on the dev set ──
# (never copying dev sentences): the new intents were taking phrasings from the old
# ones ("le gusta" → hobbies, "stack" → favorite_tech, "la pagina" → site_tech).
for _intent, _extra in {
    "skills_overview": ["his tech stack", "tech stack", "whats his stack", "what is his tech stack", "su stack tecnologico",
                        "en que tecnologias es bueno", "que tecnologias domina mejor", "en que es fuerte tecnicamente",
                        "what technologies is he strong in", "which tools is he best at"],
    "strengths": ["por que tendria que contratarlo", "por que elegirlo a el", "que lo hace mejor que los demas", "por que es mejor opcion",
                  "que tiene de especial", "por que lo escogeria", "que lo hace buen candidato", "por que deberia elegirlo",
                  "why should i choose him", "what makes him better than others", "why pick him", "what is special about him",
                  "why is he better than other candidates"],
    "reading": ["su novela preferida", "libro que mas le gusta", "su autor preferido", "que autor le gusta", "his favourite author",
                "which book does he love", "cual es el libro que mas le gusta"],
    "personal_unknown": ["que peliculas le gustan", "que comida le gusta mas", "le gusta el cine", "le gusta el anime", "que series le gustan",
                         "que platillo le gusta", "le gusta cocinar", "what food does he like", "what movies does he enjoy",
                         "does he like anime", "what series does he like", "does he like movies", "does he like to cook"],
    "compliment": ["que bonita la pagina", "la pagina esta genial", "esta bien chilera la pagina", "que buena esta la web",
                   "me gusto tu portafolio", "la pagina se ve increible", "que chilero", "the page looks great",
                   "this website is beautiful", "the site looks amazing", "love the design of this page"],
    "languages_spoken": ["sabe {LANG}", "ademas del {LANG} habla otro idioma", "que tal su {LANG}", "su nivel de {LANG}",
                         "maneja el {LANG}", "habla bien el {LANG}", "aparte de {LANG} que idiomas habla", "does he speak {LANG}",
                         "how is his {LANG}", "is his {LANG} good", "besides {LANG} what languages does he speak"],
    "phone": ["su whats", "me pasas su whats", "su wasap", "tiene wasap", "whatsapp de sebastian", "numero de whatsapp", "su cel",
              "his whats", "his cell number"],
    "current_role": ["what is he working on", "what is he up to these days", "en que esta trabajando estos dias", "where is he working now",
                     "what company is he at right now", "where does he work today", "who is he working with now", "construye agentes de voz",
                     "trabaja con agentes de voz", "que agentes de voz hace", "does he build voice agents"],
    "about": ["the short version", "who is he in short", "in a nutshell who is he", "resumido quien es", "quien es en pocas palabras",
              "en resumen quien es", "summarize who he is"],
    "education": ["where did he go to school", "which college", "what college did he attend", "college", "did he go to college",
                  "a que universidad fue"],
    "skill_query": ["has he used {SKILL} before", "did he use {SKILL} before", "ha usado {SKILL} antes", "uso {SKILL} alguna vez",
                    "has he ever worked with {SKILL}"],
    "tour": ["dame una vuelta por la pagina", "una vuelta completa", "recorreme todo", "show me the whole portfolio", "walk me around"],
}.items():
    T[_intent] = T[_intent] + _extra

# ── Seventh round: the language commands the new {LANG} questions crowded out, and the
# dev set's remaining confusions (age vs years of experience, "chamba"). ──
for _intent, _extra in {
    "set_language": ["pasalo a {LANG}", "pon la pagina en {LANG}", "cambialo a {LANG}", "quiero leerlo en {LANG}", "ponmelo en {LANG}",
                     "la quiero en {LANG}", "mejor en {LANG}", "put it in {LANG}", "make it {LANG}", "i want it in {LANG}",
                     "change it to {LANG}", "show the page in {LANG}"],
    "experience_overview": ["cuantos anos lleva trabajando", "cuantos anos lleva en esto", "cuanto tiempo lleva en el desarrollo",
                            "how many years has he worked", "how long has he been working"],
    "aegis_identity": ["que eres exactamente", "y tu que eres", "que cosa eres", "what exactly are you", "so what are you"],
    "availability": ["busca chamba", "anda buscando trabajo", "esta buscando empleo", "necesita trabajo", "is he job hunting"],
}.items():
    T[_intent] = T[_intent] + _extra

OOD += ["que idiomas se hablan en mexico", "que idioma hablan en brasil", "en que idioma hablan en japon",
        "what language do they speak in brazil", "how many languages are there in the world", "cual es el idioma mas dificil"]

FILLERS_ES += ["mmm", "eh", "bueno", "jaja", "este", "pues"]
FILLERS_EN += ["hmm", "well", "ok", "haha", "uh"]

# Polite wrappers, combined with templates at generation time.
QUESTION_WRAP = ["oye", "una pregunta", "me puedes decir", "sabes", "quisiera saber", "me gustaria saber", "dime",
                 "can you tell me", "do you know", "i was wondering", "tell me"]
COMMAND_WRAP = ["puedes", "podrias", "por favor", "porfa", "me haces el favor de", "can you", "could you", "please", "would you"]
QUESTION_INTENTS = {"about", "current_role", "experience_overview", "company_info", "projects_overview", "project_info",
                    "skills_overview", "skill_query", "education", "location", "hobbies", "guitar_info", "football", "reading",
                    "age", "salary", "availability", "languages_spoken", "full_name", "strengths", "phone", "favorite_tech",
                    "personal_unknown", "private", "site_tech"}
COMMAND_INTENTS = {"navigate", "next_section", "prev_section", "scroll", "top", "expand_experience", "collapse_experience",
                   "open_project", "highlight_skill", "set_language", "open_link", "copy_email", "tour", "voice_on", "voice_off",
                   "mode_on", "mode_off", "guitar_play"}

# Word substitutions applied to template words (never to entity words).
SYNONYMS = {
    "sebastian": ["el", "sebas", "este muchacho", "el desarrollador", "sebastian velasquez"],
    "muestrame": ["ensename", "dejame ver"],
    "quiero": ["quisiera", "me gustaria"],
    "pagina": ["web", "sitio", "portafolio"],
    "he": ["sebastian", "this guy"],
    "favorito": ["preferido"],
    "favorita": ["preferida"],
    "favorite": ["favourite"],
}

# Out-of-domain built from question frames × unrelated topics.
OOD_FRAMES = [
    "que es {X}", "como hago {X}", "como se hace {X}", "cual es el mejor {X}", "donde compro {X}", "cuanto cuesta {X}",
    "explicame {X}", "hablame de {X}", "que sabes de {X}", "recomiendame {X}", "quien invento {X}", "como funciona {X}",
    "what is {X}", "how do i make {X}", "what is the best {X}", "where can i buy {X}", "how much is {X}", "explain {X}",
    "tell me about {X}", "who invented {X}", "how does {X} work", "is {X} good", "recommend {X}",
]
OOD_X = [
    "la inflacion", "el blockchain", "una llanta", "un celular", "pan", "arroz", "cafe", "un perro", "la luna", "el sol", "marte",
    "la economia", "netflix", "una receta", "un carro", "la bolsa", "impuestos", "una pizza", "el amor", "las vacunas",
    "un poema", "una cancion", "el clima", "la gravedad", "un ensayo", "un viaje", "un hotel", "ajedrez", "un videojuego",
    "las noticias", "la democracia", "los volcanes", "el oceano", "una dieta", "el yoga", "la historia", "un gato",
    "bread", "rice", "coffee", "a dog", "the moon", "the sun", "mars", "the economy", "inflation", "a phone", "a car", "taxes",
    "pizza", "love", "vaccines", "a song", "the weather", "gravity", "an essay", "a trip", "chess", "a video game", "the news",
    "democracy", "volcanoes", "the ocean", "a diet", "elon musk", "the president", "the world cup", "a cat", "history",
]
