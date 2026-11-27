"""Final test set, written before any data iteration and only scored at the end.
holdout.py became the development set (its mistakes guided the template work);
this file is the untouched measure reported in the model card."""

import json
from pathlib import Path

E = {}

TEST = [
    ("quiero echarle un ojo a los proyectos", "navigate", {"SECTION": "projects"}),
    ("mándame a la parte de contacto", "navigate", {"SECTION": "contact"}),
    ("could you scroll to the skills", "navigate", {"SECTION": "skills"}),
    ("ir a experiencia", "navigate", {"SECTION": "experience"}),
    ("la siguiente sección porfa", "next_section", E),
    ("next part please", "next_section", E),
    ("regresa una sección", "prev_section", E),
    ("baja más", "scroll", E),
    ("súbeme al inicio", "top", E),
    ("abre el detalle de marevi", "expand_experience", {"COMPANY": "marevi"}),
    ("expande lo de steamops porfa", "expand_experience", {"COMPANY": "steamops"}),
    ("show me more about incomel's card", "expand_experience", {"COMPANY": "incomel"}),
    ("cierra la tarjeta de incomel", "collapse_experience", {"COMPANY": "incomel"}),
    ("quiero ver funcionando el sistema solar", "open_project", {"PROJECT": "solar-system"}),
    ("open the aransasu website", "open_project", {"PROJECT": "aransasu-aguilar"}),
    ("márcame react", "highlight_skill", {"SKILL": "react"}),
    ("can you highlight docker", "highlight_skill", {"SKILL": "docker"}),
    ("pásalo a inglés", "set_language", {"LANG": "en"}),
    ("i prefer spanish", "set_language", {"LANG": "es"}),
    ("quiero ver su hoja de vida", "open_link", {"LINK": "cv"}),
    ("abre su perfil de linkedin", "open_link", {"LINK": "linkedin"}),
    ("show me his github repos", "open_link", {"LINK": "github"}),
    ("me das su correo electrónico?", "copy_email", E),
    ("what's the best email for him", "copy_email", E),
    ("me interesa trabajar con sebastian", "contact_start", E),
    ("quiero hacerle una oferta de empleo", "contact_start", E),
    ("i'd like to reach out to him", "contact_start", E),
    ("envía el mensaje ya", "contact_send", E),
    ("hazme un tour rápido", "tour", E),
    ("walk me through the site", "tour", E),
    ("detén todo", "stop", E),
    ("ok stop", "stop", E),
    ("habla con voz", "voice_on", E),
    ("no quiero que hables en voz alta", "voice_off", E),
    ("conduce tú la página", "mode_on", E),
    ("dame el control otra vez", "mode_off", E),
    ("cómo procesaste mi pregunta?", "xray", E),
    ("quién es el dueño de este portafolio?", "about", E),
    ("tell me who sebastian is", "about", E),
    ("en qué trabaja actualmente?", "current_role", E),
    ("what is his job right now", "current_role", E),
    ("cuántos trabajos ha tenido?", "experience_overview", E),
    ("qué hacía en steamops?", "company_info", {"COMPANY": "steamops"}),
    ("cuál fue su puesto en marevi?", "company_info", {"COMPANY": "marevi"}),
    ("what did he do at incomel", "company_info", {"COMPANY": "incomel"}),
    ("qué proyectos personales tiene?", "projects_overview", E),
    ("does he have any side projects", "projects_overview", E),
    ("con qué hizo el sistema solar?", "project_info", {"PROJECT": "solar-system"}),
    ("qué tecnologías conoce?", "skills_overview", E),
    ("what tools does he use", "skills_overview", E),
    ("sabe docker?", "skill_query", {"SKILL": "docker"}),
    ("usa fastapi?", "skill_query", {"SKILL": "fastapi"}),
    ("does he know langchain", "skill_query", {"SKILL": "langchain"}),
    ("ha trabajado con mysql?", "skill_query", {"SKILL": "mysql"}),
    ("dónde se formó?", "education", E),
    ("did he finish university", "education", E),
    ("en qué país vive?", "location", E),
    ("qué le gusta hacer en sus ratos libres?", "hobbies", E),
    ("any interests outside coding?", "hobbies", E),
    ("sabe tocar la guitarra?", "guitar_info", E),
    ("toca un arpegio", "guitar_play", E),
    ("cuál es su equipo de fútbol?", "football", E),
    ("le gusta stephen king?", "reading", E),
    ("qué onda", "greet", E),
    ("hello aegis", "greet", E),
    ("muchas gracias aegis", "thanks", E),
    ("nos vemos luego", "bye", E),
    ("sí, dale", "affirm", E),
    ("nel", "deny", E),
    ("qué significa tu nombre?", "aegis_identity", E),
    ("quién te creó?", "creator", E),
    ("cuéntame algo chistoso", "joke", E),
    ("en qué me puedes ayudar?", "help", E),
    ("eres un bot inútil", "insult", E),
    ("abre las compuertas de la nave, hal", "hal", E),
    ("vas a dominar a los humanos?", "skynet", E),
    ("activa el modo caos", "anarchy", E),
]

OOD = [
    "cómo se prepara un café", "qué es la inteligencia emocional", "dónde queda parís", "quién ganó la champions",
    "recomiéndame un libro de cocina", "cuánto mide la torre eiffel", "cómo hago mi declaración de impuestos",
    "what's the best phone in 2026", "how do i train my dog", "explain machine learning to me", "who is the richest person",
    "what time is it in new york", "how to make pancakes", "what is bitcoin worth",
]

if __name__ == "__main__":
    here = Path(__file__).parent
    with (here / "test_final.jsonl").open("w", encoding="utf-8") as f:
        for text, intent, ents in TEST:
            f.write(json.dumps({"text": text, "intent": intent, "entities": ents}, ensure_ascii=False) + "\n")
    with (here / "ood_final.jsonl").open("w", encoding="utf-8") as f:
        for text in OOD:
            f.write(json.dumps({"text": text}, ensure_ascii=False) + "\n")
    print(f"final test: {len(TEST)}  ood: {len(OOD)}")
