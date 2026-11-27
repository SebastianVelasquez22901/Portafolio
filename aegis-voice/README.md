# A.E.G.I.S.: voz pre-renderizada

> **EN, in short:** every line A.E.G.I.S. can say is synthesised ahead of time with an open Piper voice, processed into a deeper, colder machine voice with ffmpeg, and shipped as a small MP3. Visitors download nothing until they turn the voice on, and then only the clip of the line being spoken. A line without a clip falls back to the browser's speech engine.

## Cómo funciona

1. **`scripts/voice-lines.ts`** recorre el código que habla (`replies.ts`, `brain.ts`, `dialog.ts`, `copy.ts`) con todas las intenciones, entidades, ramas aleatorias, horas del día y pasos del formulario de contacto, y escribe `lines.json`: cada frase con su idioma, su clave y el texto que se le pasa a la voz.
2. **`src/components/Aegis/spoken.ts`** es compartido por la página y por el script: calcula la clave de cada frase (FNV-1a sobre idioma y texto) y aplica el diccionario de pronunciación (anglicismos técnicos, siglas, el correo, la fecha del libro).
3. **`generate.py`** sintetiza con Piper lo que cambió, aplica el procesamiento, nivela el volumen y codifica a MP3 en `public/voice/<idioma>/<clave>.mp3`. El índice va en `src/components/Aegis/voice-manifest.json`: duración y versión de cada clip. La versión cambia si cambian el texto, la voz o cualquier parámetro, y es lo que invalida la caché del navegador.
4. **En la página** (`voice.ts`), al activar la voz se carga el índice. Cada frase busca su clip, lo descarga y lo reproduce por Web Audio. El ojo late con el volumen real de la voz. Si no hay clip, habla la voz del navegador.

Dos frases muestran algo que solo escribió el visitante (su nombre y su correo en el formulario de contacto). En pantalla se ven completas; en voz dicen una variante sin ese dato (`spoken` en la respuesta), para que también tengan clip.

## Procesamiento

| Capa | Qué hace |
|---|---|
| Voz principal | Tono 0,66 en español y 0,84 en inglés (de 3 a 7 semitonos abajo), con los formantes desplazados: un cuerpo más grande, no una cinta lenta |
| Doble de octava | La misma voz una octava abajo, formantes preservados, filtrada a 1 kHz, al 30 % |
| Capa metálica | Filtro de peine con ecos de 4, 7 y 11 ms sobre los agudos, al 16 % |
| Sala | Reflexiones tempranas de 29, 47 y 71 ms, cortas y duras |
| Ecualización | +3,5 dB en 110 Hz, −3 dB en 400 Hz, +2,5 dB en 2,8 kHz |
| Saturación | Tanh suave |
| Nivel | −19 dBFS de RMS en la parte hablada, picos por debajo de −1,5 dBFS |

Todo vive en `FX`, `PITCH` y `SYNTH` al inicio de `generate.py`. Cambiar un valor y volver a correr el script regenera todos los clips.

## Voces

Elegidas entre voces masculinas de licencia abierta, midiendo dos cosas: el tono (mediana de F0) y cuánto se entiende cada frase (tasa de error de palabras, WER, de Whisper `small`).

| Idioma | Voz | Licencia del dataset | Tono seco → procesado |
|---|---|---|---|
| Español | `es_MX-claude-high` | Apache-2.0 | 182 → ~121 Hz (factor 0,66) |
| Inglés | `en_US-joe-medium` | CC0 | 99 → ~90 Hz (factor 0,84) |

**Cómo se eligió el español.** Una primera pasada con `ald` dio un 55 % de WER en los clips procesados. Para separar qué tenía la culpa, la voz o los efectos, se midieron las mismas 18 frases (navegación, reacciones, habilidades) con cada voz, en seco y con variantes de la cadena:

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

Se quedó en 0,66 con la cadena completa: más abajo, las palabras empiezan a emborronarse. La diferencia entre variantes cercanas (±5 %) está dentro del ruido de 18 frases.

Se descartaron `en_US-ryan-high` (CC BY-NC-SA: no comercial) y `en_GB-alan-medium` (licencia sin especificar).

## Uso

```bash
# Una vez
python -m venv aegis-voice/.venv
aegis-voice/.venv/Scripts/python -m pip install -r aegis-voice/requirements.txt
cd aegis-voice && .venv/Scripts/python -m piper.download_voices --data-dir models es_MX-claude-high en_US-joe-medium

# Cada vez que cambie el contenido del portafolio o una respuesta
npm run aegis:voice

# Verificación: cobertura, volumen y lo que entiende Whisper de una muestra
npm run aegis:voice:check
```

`--audition` deja muestras de cada voz candidata, en seco y procesadas, en `aegis-voice/audition/`.
