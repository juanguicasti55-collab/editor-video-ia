# Temas completos (grupo M) y subtítulos de tema (grupo S)

Un **tema** es un look entero para un video: subtítulos, una textura sobre la imagen y 3–5 códigos del menú que combinan.
Sirve cuando la persona dice una sensación («que se vea futurista», «tipo cómic», «true crime») en vez de pedir códigos.
Piezas: `references/fx-temas.tsx` → `src/temas.tsx` (`SubsTema`, `TexturaTema`, `MarcoHUD`).

Origen: adaptados de los temas de ContentSkills de Blotato (licencia MIT, ver `THIRD_PARTY_NOTICES.md`), reescritos en
Remotion. Se dejaron fuera los temas que imitan una marca o un juego (GTA6) y los que dependen de ilustraciones pintadas
con IA (psicodélico).

## Reglas
- **Colores y letras: igual que siempre, se preguntan en cada video.** Por defecto las piezas toman el acento y el segundo
  color de la marca (`C.lime`, `C.violet`) y las letras de `theme.ts`. Los colores propios del tema (pizarra verde, cómic
  amarillo y rojo, futurista cian) se usan **solo si la persona los pide o dice que sí en la ficha**: `paleta="tema"`.
- Las letras que hacen al tema están en la tabla de abajo: se proponen en la pregunta 4 como una opción más; si la persona
  dice que sí, se agregan a `theme.ts` (`@remotion/google-fonts/<Familia>` o `scripts/fuentes.py`) y se pasan con `letra`.
- **Un solo subtítulo por video** (uno S o uno C, nunca los dos). Mientras P1 está en pantalla, `ocultar` ese tramo.
- La textura va justo después de `Cam2`/`CamV` y antes de los textos. `fuerza` 0,3–0,5: se tiene que notar sin ensuciar la cara.
- Nada sobre la cara: `y` de `SubsTema` = centro del bloque, debajo del mentón (`caras.py`). Por defecto 1480.
- Los temas cuentan dentro del presupuesto de 5–6 estilos por video: el tema = 1 S + 1 textura + 3–4 códigos.

## M · Temas completos
| Código | Tema | Se siente | Subtítulo | Textura | Combina con | Letras del tema |
|---|---|---|---|---|---|---|
| M1 | Futurista | Interfaz de ciencia ficción: líneas finas que brillan, esquinas en ángulo, lecturas en mono. Tecnología, IA, sistemas | S1 · S2 · S3 | `lineas` + `MarcoHUD` | T5 · A18 · A12 · K5 | Rajdhani · Orbitron · Share Tech Mono |
| M2 | Vidrio | Tarjetas de vidrio esmerilado, bordes redondos, una sola letra limpia. Profesional, rápido | S4 · S5 · S6 | — | A1 · D12 · A5 · T7 | Inter Tight |
| M3 | Grunge | Afiche de calle fotocopiado: papel roto, cinta, sellos, marcador. Crudo, rebelde, opiniones fuertes | S7 · S8 · S9 · S10 | `fotocopia` | D3 · A10 · T10 · H3 | Montserrat 900 · Anton · Special Elite · Permanent Marker |
| M4 | Pizarra | Clase con tiza: todo escrito a mano. Explicaciones, pasos, «te lo explico rápido» | S11 | `polvo` | P4 · A9 · I1 · P3 | Caveat · Permanent Marker |
| M5 | Cómic | Página de cómic: cajas con tinta, sombras duras, trama de puntos. Humor, historias, reacciones | S12 · S13 · S14 | `puntos` | T8 · A11 · H9 | Bangers · Comic Neue · Bebas Neue |
| M6 | Terror / true crime | Títulos de miedo: mayúsculas chicas y espaciadas, una letra roja, grano y rayones. Historias, misterio, «lo que no te dicen» | S15 · S16 | `pelicula` | G3 · D7 · T9 · I3 | Bebas Neue · Barlow Condensed · Courier Prime |
| M7 | Líneas de luz | Líneas finas de luz con eco rojo y azul sobre negro. Datos, causa y efecto, lanzamientos | S17 · S18 | — | D13 · A18 · G3 · I2 | Michroma · IBM Plex Mono |

Ficha de estilo con un tema (ejemplo): «M3 Grunge: S7 papel rasgado (subtítulo), textura fotocopia, D3 notas en la pared
para la lista, T10 cámara a saltos en el remate, H3 en el gancho. Colores de tu marca; ¿quieres las letras del tema
(Anton y Special Elite)?».

## S · Subtítulos de tema
`<SubsTema estilo="s7" ocultar={[[0, 2.4]]} y={1480} />` · `paleta="tema"` solo con el sí de la persona · `letra` cambia la letra.
| Código | Subtítulo | Qué se ve | Tema |
|---|---|---|---|
| S1 | HUD | Mayúsculas técnicas; la palabra dicha en un bloque del acento con esquinas cortadas y brillo | Futurista |
| S2 | Palabra que se enciende | Cada palabra se ilumina con brillo del acento al decirla y queda tenue | Futurista |
| S3 | Terminal | La frase se escribe con la voz en una franja oscura, detrás de «>» y con cursor | Futurista |
| S4 | Pastilla de vidrio | Frase corta en una pastilla de vidrio ahumado; la palabra dicha en una pastilla del acento | Vidrio |
| S5 | Letras desde el desenfoque | Una palabra a la vez; sus letras salen una por una del desenfoque | Vidrio |
| S6 | Barra de tinta | Mayúsculas blancas sobre una barra oscura; la dicha subrayada en el acento. La que mejor se lee sobre fondos claros | Vidrio |
| S7 | Papel rasgado | La palabra dicha en un trozo de papel del acento, roto en los bordes y torcido | Grunge |
| S8 | Resaltador | Un trazo del segundo color se arrastra detrás de cada palabra al decirla | Grunge |
| S9 | Sello | Una palabra a la vez, cae grande y torcida como un sello y se asienta. Las `claves` en el segundo color | Grunge |
| S10 | Recortes | Cada palabra en su papelito (fondos y letras distintas), pegado al decirla, como nota de rescate | Grunge |
| S11 | Pizarra | Frase en tiza sobre una pizarra con marco de madera; la dicha en tiza de color | Pizarra |
| S12 | Cartela de cómic | Mayúsculas en una caja del acento con borde de tinta y sombra dura; la dicha en el segundo color | Cómic |
| S13 | Grito de cómic | Mayúsculas grandes con contorno grueso de tinta; la dicha crece, se tuerce y toma el acento | Cómic |
| S14 | Globo de diálogo | Globo blanco con cola; las palabras se escriben dentro al decirlas | Cómic |
| S15 | Parpadeo | Cada palabra se enciende como un tubo que falla; la primera letra de la dicha en el acento | Terror |
| S16 | Desclasificado | Cada palabra empieza tapada con una barra negra y se destapa al decirla | Terror |
| S17 | Eco de luz | Mayúsculas espaciadas; la dicha con un eco del acento y otro del segundo color | Líneas de luz |
| S18 | Aterrizaje | Cada palabra cae encendida en el acento y se enfría a blanco mientras se cierra el espaciado | Líneas de luz |

## Texturas y marco
- `<TexturaTema tipo="lineas" | "puntos" | "polvo" | "pelicula" | "fotocopia" fuerza={0.4} />`: todo el video o un tramo
  (`from`, `to`). Los granos cambian a 12 cuadros por segundo con semilla: el render siempre sale igual.
- `<MarcoHUD etiqueta="SISTEMA · DÍA 03" />`: esquinas en ángulo (y 300 a 1620, fuera de la barra de Instagram) y la
  lectura con reloj abajo, para no chocar con el título del gancho. Solo en M1.

## Probado
Las 18 piezas S, las 5 texturas y el marco se renderizaron en un video de prueba 1080×1920 con las letras de cada tema
(8-dic-2026), sin errores. El letrero del marco HUD se bajó porque chocaba con el título del gancho.
Falta probarlas sobre una grabación real: en el primer video con un tema, mirar fotogramas del gancho, de un tramo con
textura y del cierre antes de renderizar todo.
