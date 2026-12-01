# A.E.G.I.S.: voz pre-renderizada

> **EN, in short:** every line A.E.G.I.S. can say is synthesised ahead of time with an open Piper voice (English) and that same voice cloned into Spanish with Chatterbox, so it sounds like one character in both languages, then shaped into a dark, mid-low, eloquent and melodic voice (Praat for the intonation, ffmpeg for the rest), and shipped as a small MP3. Visitors download nothing until they turn the voice on, and then only the clip of the line being spoken. A line without a clip falls back to the browser's speech engine.

## Cómo funciona

1. **`scripts/voice-lines.ts`** recorre el código que habla (`replies.ts`, `brain.ts`, `dialog.ts`, `copy.ts`) con todas las intenciones, entidades, ramas aleatorias, horas del día y pasos del formulario de contacto, y escribe `lines.json`: cada frase con su idioma, su clave y el texto que se le pasa a la voz.
2. **`src/components/Aegis/spoken.ts`** es compartido por la página y por el script: calcula la clave de cada frase (FNV-1a sobre idioma y texto) y aplica el diccionario de pronunciación (anglicismos técnicos, siglas, el correo, la fecha del libro).
3. **`clone.py`** (en su propio entorno, `.venv-clone`) dice en español, con la voz inglesa clonada, cada frase en español que cambió, y deja la toma en seco en `cloned/es/`.
4. **`generate.py`** sintetiza con Piper el inglés que cambió, toma las frases en español de `cloned/es/`, aplica el procesamiento, nivela el volumen y codifica a MP3 en `public/voice/<idioma>/<clave>.mp3`. El índice va en `src/components/Aegis/voice-manifest.json`: duración y versión de cada clip. La versión cambia si cambian el texto, la voz o cualquier parámetro, y es lo que invalida la caché del navegador.
5. **En la página** (`voice.ts`), al activar la voz se carga el índice. Cada frase busca su clip, lo descarga y lo reproduce por Web Audio. El ojo late con el volumen real de la voz. Si no hay clip, habla la voz del navegador.

Dos frases muestran algo que solo escribió el visitante (su nombre y su correo en el formulario de contacto). En pantalla se ven completas; en voz dicen una variante sin ese dato (`spoken` en la respuesta), para que también tengan clip.

## Carácter

Tenebrosa, semigrave, elocuente y melódica.

| Rasgo | Cómo se logra |
|---|---|
| Semigrave | Tono 0,92 en los dos idiomas, con los formantes desplazados (un cuerpo más grande, no una cinta lenta): unos 95 Hz en inglés y unos 120 Hz en español, donde la voz clonada sale algo más aguda |
| Elocuente | 12 % más lenta que la voz original, 0,32 s de silencio entre oraciones y apenas un rastro de capa metálica, para que articule como una persona |
| Melódica | La curva de entonación se amplía con Praat (PSOLA): las subidas suben más y las bajadas bajan más, sin tocar timbre ni ritmo. Factor 1,6 en los dos idiomas (en inglés, de 7,2 a 8,8 semitonos de rango) |
| Tenebrosa | Una sombra una octava abajo, agudos oscurecidos y una cola larga y oscura detrás de la voz, como una sala grande |

Subir `noise_scale` en Piper no la hace más melódica, solo más aleatoria: en las pruebas el rango de entonación no creció (en inglés incluso bajó). Por eso la melodía se trabaja después, con Praat.

## Procesamiento

| Capa | Qué hace |
|---|---|
| Entonación | Contorno de tono ampliado alrededor de su media (`MELODY`) |
| Voz principal | Tono bajado según `PITCH`, formantes desplazados |
| Sombra de octava | La misma voz una octava abajo, formantes preservados, filtrada a 1 kHz, al 20 % |
| Capa metálica | Filtro de peine con ecos de 4, 7 y 11 ms sobre los agudos, al 6 % |
| Ecualización | +3,5 dB en 110 Hz, −3 dB en 400 Hz, +2 dB en 2,8 kHz, −4 dB por encima de 5 kHz |
| Sala | Reflexiones tempranas de 29, 47 y 71 ms |
| Cola | Ecos de 110 a 500 ms, filtrados entre 150 Hz y 2,6 kHz, al 22 % |
| Saturación | Tanh suave |
| Nivel | −19 dBFS de RMS en la parte hablada, picos por debajo de −1,5 dBFS |

Todo vive en `SYNTH`, `MELODY`, `SENTENCE_PAUSE`, `FX` y `PITCH` al inicio de `generate.py`. Cambiar un valor y volver a correr el script regenera los clips afectados.

## Voces

Elegidas entre voces masculinas de licencia abierta, midiendo dos cosas: el tono (mediana de F0) y cuánto se entiende cada frase (tasa de error de palabras, WER, de Whisper `small`).

| Idioma | Voz | Licencia | Tono procesado |
|---|---|---|---|
| Inglés | Piper `en_US-joe-medium` | CC0 (dataset) | ~95 Hz (factor 0,92) |
| Español | `en_US-joe-medium` clonada con Chatterbox Multilingual (Resemble AI) | MIT (modelo) | ~120 Hz (factor 0,92) |

**Español: la voz inglesa, clonada.** Con dos voces de Piper, una por idioma, A.E.G.I.S. sonaba como dos personajes distintos, y la española, bajada de tono hasta 0,74, sonaba rara. Ahora el español es la misma voz inglesa: `clone.py` le da a Chatterbox unos 17 s de `joe` en seco (`reference/aegis-en.flac`) y Chatterbox dice cada frase en español con ese timbre. Después pasa por la misma cadena que el inglés, sin cambiar nada.

- `cfg_weight` 0 en vez de 0,5 (el valor por defecto): con 0,5 se colaba más acento inglés. Se eligió de oído, con las mismas tres frases en las dos variantes. Whisper entendió bien las dos.
- Cada toma usa una semilla fija, derivada de su clave, así que volver a correr el script da lo mismo. Si una toma sale mal (palabras cortadas o repetidas), `clone.py --redo <clave>` la rehace con otra semilla, que queda anotada en `cloned/seeds.json`.
- Con las frases muy cortas ("Cerrado.", "Bajando."), Chatterbox a veces no se detiene: repite la palabra o balbucea. `generate.py --trim <clave>` busca con Whisper dónde termina la última palabra de la frase y corta la toma ahí. El corte queda en `cloned/trims.json` y cuenta en la versión del clip.
- En la primera pasada, 37 de 194 tomas salieron con defectos: balbuceo, palabras cortadas o, en un caso, 32 s de algo parecido al inglés. Se rehicieron con hasta tres semillas más, se eligió la mejor de cada una con Whisper y las 10 que seguían balbuceando se recortaron.
- En CPU, cada frase tarda alrededor de un minuto, y el modelo ocupa unos 6–8 GB de RAM mientras trabaja.
- Chatterbox marca su audio con una marca de agua imperceptible (Perth), pensada para identificar audio sintético.

**Historia: la primera voz en español.** Antes de la clonación, el español usaba `es_MX-claude-high`. Una primera pasada con `ald` dio un 55 % de WER en los clips procesados. Para separar qué tenía la culpa, la voz o los efectos, se midieron las mismas 18 frases (navegación, reacciones, habilidades) con cada voz, en seco y con variantes de la cadena:

| Voz | Seco | Cadena completa (0,76) | Tono 0,84 | Mezcla ligera (0,84) |
|---|---|---|---|---|
| `es_MX-ald-medium` | 44,5 % | 54,6 % | 49,9 % | 43,2 % |
| `es_ES-davefx-medium` | 8,0 % | 35,7 % | 18,2 % | 13,0 % |
| `es_MX-claude-high` | 7,8 % | 14,2 % | 7,5 % | 7,5 % |

La culpa era de la voz: `ald` ya se entiende mal en seco. `claude` es la más clara y la que mejor resiste el procesamiento, pero también la más aguda, así que se buscó hasta dónde se puede bajar:

| `claude`, variante | WER | Tono |
|---|---|---|
| Cadena completa, 0,70 | 11,0 % | 128 Hz |
| Mezcla ligera, 0,66 | 10,9 % | 121 Hz |
| Mezcla media, 0,62 | 15,7 % | 115 Hz |

Esa búsqueda dejó la primera versión en 0,66 (~121 Hz): más abajo, las palabras empiezan a emborronarse. El carácter actual, semigrave, usa 0,74. La diferencia entre variantes cercanas (±5 %) está dentro del ruido de 18 frases.

Se descartaron `en_US-ryan-high` (CC BY-NC-SA: no comercial) y `en_GB-alan-medium` (licencia sin especificar).

## Uso

```bash
# Una vez
python -m venv aegis-voice/.venv
aegis-voice/.venv/Scripts/python -m pip install -r aegis-voice/requirements.txt
cd aegis-voice && .venv/Scripts/python -m piper.download_voices --data-dir models en_US-joe-medium
# El clonador del español, en un entorno aparte (ver requirements-clone.txt)
py -3.12 -m venv .venv-clone
.venv-clone/Scripts/python -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
.venv-clone/Scripts/python -m pip install -r requirements-clone.txt

# Cada vez que cambie el contenido del portafolio o una respuesta
npm run aegis:voice

# Verificación: cobertura, volumen y lo que entiende Whisper de una muestra
npm run aegis:voice:check
```

`--audition` deja muestras de cada voz candidata, en seco y procesadas, en `aegis-voice/audition/`.
