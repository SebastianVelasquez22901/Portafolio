# A.E.G.I.S. NLU: ficha del modelo

> **EN, in short:** a 379k-parameter transformer encoder, designed and trained from scratch for this portfolio. It reads what a visitor types (Spanish or English), picks one of 66 intents and tags the entities (section, company, project, skill, language, link). It runs **in the visitor's browser** through a hand-written TypeScript forward pass: no server, no API key, no per-message cost. Trained on templates plus real sentences from Amazon MASSIVE and Tatoeba, with dictionary synonyms reviewed from WordNet. Final test: 84.4 % intent accuracy, 98 % entity F1, 92.9 % out-of-domain rejection (see the history below: v3 added 14 intents and traded some accuracy on the old ones for far better rejection).

A.E.G.I.S. no es un LLM. No genera texto: **entiende** qué quiere el visitante, y las respuestas salen de los datos reales del portafolio (`src/data/constants.*.ts`). Por diseño no puede inventar datos.

## Arquitectura

| | |
|---|---|
| Tipo | Encoder transformer (estilo BERT en miniatura), pre-LayerNorm |
| Capas / dimensión / cabezas / FFN | 3 / 96 / 4 / 192, GELU (aproximación tanh) |
| Entrada | `[CLS]` + hasta 32 tokens BPE, embeddings posicionales aprendidos |
| Tokenizador | BPE propio, 1.500 tokens, entrenado sobre el mismo corpus |
| Cabeza 1 | Intención: `[CLS]` → 66 clases (incluida `ood`, fuera de dominio) |
| Cabeza 2 | Entidades: etiquetas BIO por token para `SECTION`, `COMPANY`, `PROJECT`, `SKILL`, `LANG` y `LINK` |
| Parámetros | 379.375 |
| Peso en el navegador | 395 KB (int8 por fila + escalas float32), unos 400 KB comprimido |
| Inferencia | unos 5 ms por frase en CPU, en TypeScript sin librerías |

Las entidades detectadas se resuelven contra un catálogo de alias con distancia de edición, así que "incomell" se resuelve como Incomel. Si el etiquetador no marca nada, se busca el alias en la frase completa.

## Datos

- **Plantillas propias (sintéticas):** frases en español e inglés (`intents.py`), combinadas con los alias de cada entidad. Para que el modelo tolere cómo escribe la gente de verdad, se agregan errores de tipeo, muletillas ("oye", "mmm", "porfa"), envoltorios corteses, sinónimos y palabras omitidas.
- **Frases reales de corpus abiertos** (`external.py`, unas 2.400 en total):
  - **Amazon MASSIVE 1.1** (es-ES y en-US): formas reales de saludar, preguntar "¿cómo estás?" y pedir un chiste. Además, peticiones a asistentes (clima, alarmas, recetas, datos curiosos) como ejemplos fuera de dominio. Se excluyeron las categorías que chocan con intenciones propias: silenciar, poner música y enviar correo.
  - **Tatoeba** (spa y eng): charla casual con patrones exactos ("gracias", "adiós", "¿cómo estás?") y preguntas impersonales sobre cualquier otro tema como negativos. Las preguntas con pronombres ("¿qué hace él?", "what can I do?") se descartan, porque para A.E.G.I.S. "él" siempre es Sebastian y "tú" es la propia IA.
- **Sinónimos de diccionario:** se tomaron candidatos de **WordNet** (Princeton, inglés) y del **wordnet español del MCR** (vía Open Multilingual Wordnet). Los synsets mezclan acepciones ("detener" → "arrestar"), así que cada sinónimo se revisó a mano y se conjugó como lo escribiría un visitante: "recalca Python", "¿qué aficiones tiene?", "quiero reclutarlo".
- **Fuente única:** `scripts/export-knowledge.ts` exporta empresas, proyectos y habilidades desde los constants del sitio. Si cambia el contenido, se reentrena con lo nuevo.
- **No se usó el Diccionario de la RAE:** su contenido no tiene licencia abierta y su aviso legal no permite la extracción automatizada.

### Atribuciones

- Amazon MASSIVE: FitzGerald et al., 2022, *MASSIVE: A 1M-Example Multilingual Natural Language Understanding Dataset*. CC BY 4.0.
- Tatoeba (tatoeba.org): oraciones bajo CC BY 2.0 FR.
- WordNet 3.0, Princeton University: licencia de WordNet.
- Multilingual Central Repository 3.0 (Gonzalez-Agirre, Laparra y Rigau, 2012), datos en español: CC BY 3.0, vía Open Multilingual Wordnet (Bond y Paik, 2012).

Los corpus se descargan en `data/external/` y no se versionan. Solo el modelo entrenado viaja con el sitio.

## Evaluación

Hay dos conjuntos escritos **a mano**, con frases que no salen de las plantillas:

| Conjunto | Uso | Intención | Entidades (F1) | Rechazo fuera de dominio |
|---|---|---|---|---|
| `holdout` (253 + 34 OOD) | **Desarrollo**: sus errores guiaron las rondas de datos | 95,3 % | 100 % | 82,4 % |
| `test_final` (77 + 14 OOD) | **Prueba final**: escrito antes de iterar (ver la nota de v3) | **84,4 %** | **98,0 %** | **92,9 %** |

Historial de la prueba final:
- **v1, solo plantillas:** 88,3 % de intención, 100 % de entidades y 92,9 % de rechazo.
- **v2, con corpus y diccionarios:** subió la intención, pero el rechazo bajó de 13/14 a 11/14. Las tres frases que se colaron están cerca del dominio: "inteligencia emocional" (por "inteligencia"), "¿dónde queda París?" (parecida a "¿dónde vive?") y "libro de cocina" (por "libro").

- **v3, 14 intenciones nuevas:** edad, salario, disponibilidad, idiomas, nombre completo, por qué contratarlo, teléfono, tecnología favorita, datos personales que no están en la página, temas privados, con qué está hecha la página, "¿eres ChatGPT?", cumplidos y charla sobre el propio A.E.G.I.S. Un visitante preguntó la edad de Sebastian y recibió "no está en mis registros", sin señal de haber entendido. Ahora la pregunta se reconoce aunque la respuesta siga siendo "no lo sé": A.E.G.I.S. nunca inventa el dato. La prueba final quedó en 84,4 % de intención (antes 89,6 %) y 92,9 % de rechazo (antes 78,6 %).
- **Nota de honestidad sobre v3:** la prueba final se miró después de la sexta ronda. La séptima corrigió un choque que ya se esperaba (las preguntas "sabe {idioma}" contra el comando "pásalo a {idioma}") y los errores del set de desarrollo, pero desde v3 la prueba final ya no es totalmente ciega. Para una medición limpia hace falta un conjunto nuevo, escrito sin ver al modelo.
- La meta para la intención era ≥ 90 %. En v2 la prueba final quedó en 89,6 %, y no se ajustó nada mirando esos errores para no contaminarla.
- Algunos errores producen igual la acción correcta en la página: `company_info` también abre la tarjeta de la empresa, y `stop` equivale a "no" en un diálogo.
- Las intenciones que toman la pantalla (Rayos X, anarquía, modo A.E.G.I.S.) tienen además una protección en la política: solo se ejecutan si la frase las nombra explícitamente.
- "Acierto de intención" cuenta como correctas las intenciones distintas que llevan a la misma acción (por ejemplo, `navigate` a experiencia y `experience_overview`). Sin esa equivalencia, el set de desarrollo da 91,3 % y la prueba final 88,3 %.
- El umbral de confianza (0,548) se calibró en el set de desarrollo. Por debajo de él, A.E.G.I.S. responde "no está en mis registros", o pregunta "¿se refiere a X o a Y?" si duda entre dos intenciones.
- La cuantización a int8 no cambió ninguna predicción en ninguno de los dos conjuntos.
- `scripts/parity.mjs` verifica que el forward pass en TypeScript calcula lo mismo que PyTorch. La diferencia máxima de logits es 4,8 × 10⁻⁶.

## Limitaciones

- **Vocabulario cerrado:** sabe de lo que hay en el portafolio, y una pregunta fuera de sus 65 intenciones se rechaza.
- **Mismo autor:** las plantillas y los conjuntos de prueba los escribió la misma persona, así que la precisión con visitantes reales puede ser menor.
- **Respaldo:** si el modelo no carga, A.E.G.I.S. sigue funcionando con reglas de palabras clave (`src/components/Aegis/rules.ts`).

## Reproducir

```bash
cd aegis-model
python -m venv .venv
.venv/Scripts/pip install torch numpy --index-url https://download.pytorch.org/whl/cpu
cd ..
npm run aegis:knowledge   # exporta los datos del sitio
# corpus abiertos (opcional; external.py los usa si existen):
#   MASSIVE 1.1  -> data/external/massive/1.1/data/{es-ES,en-US}.jsonl
#   Tatoeba      -> data/external/tatoeba/{spa,eng}_sentences.tsv
python -I aegis-model/external.py
npm run aegis:train       # genera datos, entrena (CPU, unos minutos), evalúa y exporta
npm run aegis:parity      # verifica TypeScript contra PyTorch
```
