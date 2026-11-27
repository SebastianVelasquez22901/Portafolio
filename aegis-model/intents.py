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
        "which country", "is he remote",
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

FILLERS_ES += ["mmm", "eh", "bueno", "jaja", "este", "pues"]
FILLERS_EN += ["hmm", "well", "ok", "haha", "uh"]

# Polite wrappers, combined with templates at generation time.
QUESTION_WRAP = ["oye", "una pregunta", "me puedes decir", "sabes", "quisiera saber", "me gustaria saber", "dime",
                 "can you tell me", "do you know", "i was wondering", "tell me"]
COMMAND_WRAP = ["puedes", "podrias", "por favor", "porfa", "me haces el favor de", "can you", "could you", "please", "would you"]
QUESTION_INTENTS = {"about", "current_role", "experience_overview", "company_info", "projects_overview", "project_info",
                    "skills_overview", "skill_query", "education", "location", "hobbies", "guitar_info", "football", "reading"}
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
