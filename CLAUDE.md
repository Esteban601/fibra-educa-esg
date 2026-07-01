# CLAUDE.md — Fibra Educa ESG (micrositio ASG)

> Repo: `fibra-educa-esg` · Stack: Django + Heroku · Estructura: todo bajo `frontend/`
> Sistema de diseño base: portado de `montepio-esg` (carpeta hermana en `repositorios/`)
> Fuente de marca e imágenes de referencia: `Ri.Educa` (carpeta hermana) — SOLO marca e imágenes, NUNCA su código.

Este archivo es la fuente de verdad del proyecto. Léelo completo antes de crear, portar o editar cualquier archivo.

---

## 0. Qué es este proyecto

Micrositio ASG (Ambiental, Social, Gobernanza) de **Fibra Educa** (BMV: EDUCA), la primera y única Fibra mexicana enfocada en infraestructura educativa. Reemplaza la sección de sostenibilidad actual del sitio (`fibraeduca.com/modelo-sostenible`, hecha por IRDesign, con datos de 2024).

Objetivo: elevar la ejecución al nivel del micrositio de Montepío (premium, editorial, con motion sofisticado) **respetando la identidad de marca de Fibra Educa** (sus colores y logo, NO su tipografía de oficina ni su CSS).

Son **6 páginas** (ver §5). Esta es una entrega multi-fase; se construye y valida página por página.

---

## 1. Principio rector: CERO INVENCIÓN

Toda cifra, dato, nombre, fecha o afirmación del sitio debe trazar a una fuente verificable. **Nunca inventar, redondear sin marcar, ni "rellenar" un dato faltante.** Si un dato no está en la fuente, se omite o se marca como pendiente — no se inventa.

Este principio tiene prioridad sobre la estética. Un KPI bonito con un número inventado es un defecto crítico.

---

## 2. Protocolo de fuentes (REGLA DURA)

Hay dos relojes distintos en este proyecto. No se mezclan sin etiqueta.

### 2.1 Datos ASG / de impacto → SOLO del IAS 2025
Becas, certificaciones EDGE, energía renovable, emisiones, agua, residuos, gobierno corporativo, materialidad, ODS, bonos sostenibles, paridad de género, capacitación.

- **Fuente única:** Informe Anual de Sostenibilidad 2025 (cierre 31-dic-2025). Los KPIs de bonos cuentan con aseguramiento limitado de EY/Mancera — por eso es la fuente con autoridad.
- **Prohibido:** tomar cifras ASG del sitio actual de EDUCA (está en datos 2024) o de reportes trimestrales.

### 2.2 Datos bursátiles / financieros → 1T26, SIEMPRE etiquetados
Precio del CBFI, capitalización de mercado, distribución, apalancamiento, LTV.

- Pueden venir del 1T26 (cierre 31-mar-2026), pero **cada dato debe llevar su fecha de corte visible** (ej. "Al 1T26", "Al cierre 2025").
- **Prohibido:** poner un dato bursátil del 1T26 junto a uno ASG de dic-2025 sin etiquetar ambos. Un analista que cruce cifras vería dos fechas conviviendo sin aviso.

### 2.3 Verificación de cifras clave del IAS 2025 (ancla)
Estas son las cifras correctas. Si en algún momento aparece otra versión (del sitio viejo), gana esta:
- Becas activas 2025: **874** (74% mujeres) — SPT 2025 era 872, se superó.
- Inversión en becas 2025: **$58.7 millones** (no $54.7M, ese es dato viejo).
- Egresados generación 2025: **297** · acumulado histórico: **343**.
- Inmuebles certificados EDGE: **10** = **114,158 m²** = 21.20% del ABR base 2022.
- Energía renovable 2025: **33.86%** del consumo del año base (SPT 2025 era 23%, superado). Generación: **1,083,245.5 kWh**.
- Propiedades: **78** · ABR total: **632,655 m²** · Ocupación: **100%** · Presencia: **21 estados**.
- Comité Técnico: **7 miembros**, **86% independientes**, **43% mujeres**.
- Colaboradores: **42**, **57% mujeres**.
- Cap. de mercado: **~US$3.5 BN** (al 31-ene-2026 — ETIQUETAR). Calificaciones: AAA HR Ratings, AA+ Moody's.

---

## 3. Identidad visual

### 3.1 Paleta de marca Fibra Educa
Reemplaza la paleta roja/dorada/crema de Montepío. Mapear a las variables del design system (§6.2).

| Rol | Hex | Uso |
|-----|-----|-----|
| Azul marino (primario) | `#23356B` | Color dominante: estructura, texto display, fondos oscuros, eyebrows |
| Azul profundo | `#1D3164` | Sombras del hero, profundidad, hover sobre azul |
| Verde (acento ASG) | `#59A971` | Acento primario de sostenibilidad: deltas positivos, líneas decorativas, detalles |
| Naranja (acento puntual) | `#EB8705` | Reservado: CTAs puntuales, highlights de dato, NO para grandes superficies |

**Disciplina cromática (igual que el dorado de Montepío):** el azul manda. El verde es el acento semántico (es un sitio de sostenibilidad → el verde gana). El naranja es puntual, casi un subrayado. NO usar los tres con igual peso: tres colores fuertes compitiendo = bandera, no premium.

> ⚠️ Verificar estos hex contra el manual de marca de Fibra Educa si existe. `#59A971` vs `#56AD71` aparecieron ambos en el CSS viejo; se usa `#59A971` por mayor frecuencia. Si el manual dice otra cosa, el manual gana.

### 3.2 Tipografía
- **Display (títulos):** **Fraunces** — serif contemporánea, vía Google Fonts. Reemplaza Playfair Display. Comunica moderno + serio sin la pesadez decimonónica de Playfair (que pertenece al mundo patrimonial de Montepío, no al educativo-tech de EDUCA).
- **Body (texto, labels, KPI secundarios):** **Inter** — se conserva del design system. EDUCA ya la usa en su página "educativo", hay precedente de marca.
- **DESCARTADO:** Aptos y el kit de Typekit `juf1irj`. Es un kit ajeno (de IRDesign); si lo apagan, el sitio pierde su fuente. No dependemos de kits que no controlamos.

El swap es trivial: el design system define las familias en dos variables (`--mls-font-display`, `--mls-font-body`). Cambiar Playfair→Fraunces es una línea + el `<link>` de Google Fonts en el base. Toda la escala tipográfica (clamps, letter-spacing) se reutiliza intacta.

---

## 4. Sistema de diseño: qué se porta de Montepío y qué NO

### 4.1 SE PORTA (el kit limpio)
Copiar desde `montepio-esg/frontend/static/` al repo nuevo:
- `css/montepio-design-system.css` → tokens, utilities `.mls-`, reset, tipografía base. **Aquí se hace el swap de paleta y tipografía.**
- `css/montepio-home.css` → estilos de los componentes (hero, KPI, stats, ejes, aspectos, mapa, footer-denuncia). 96 selectores `.mls-`.
- `js/montepio-home.js` → todo el motion (ver §4.3).
- `js/countTo.js` → plugin count-up (dependencia del motion).
- Vanilla-tilt vía CDN (efecto 3D en cards). Mantener.

### 4.2 NO SE PORTA (deuda legacy del tema FINN/carso)
NO copiar: `constantes.css`, `js.js`, `jsinv.js`, `wow.min.js`, Revolution slider, `antonio.css`/`tania.css`/`dani.css`/`david.css`, theme-elements, owl, isotope, ni el resto del tema heredado. El design system `.mls-` es autosuficiente (trae su propio reset y tipografía base).

Bootstrap: solo si se necesita su grid para el header/menú. Evaluar en scaffolding; preferir CSS propio.

### 4.3 Motion a preservar (es el "wow")
El `montepio-home.js` es sofisticado. Preservar intacto su comportamiento:
- **Counters scroll-driven:** los números cuentan ligados a la posición de scroll (suben/bajan), con stagger por KPI y wobble tipo slot-machine en la zona media. NO es un count-up al entrar al viewport — es scroll-driven. Consume `.mls-stats-grid` con `.mls-count` (atributos `data-target`, `data-format`, `data-decimals`).
- **Parallax del hero:** translateY + fade del contenido (`.mls-hero__content`), no de la imagen.
- **Cursor magnético** en `[data-magnetic]`, **tilt 3D** en `[data-tilt]`, **lead palabra por palabra**, **barrido clip-path** en aspectos.
- Respeta `prefers-reduced-motion` y `hover:hover`. NO romper esto.

> **Lenis (smooth scroll): MANTENER DESACTIVADO.** El JS lo tiene apagado a propósito — el scroll nativo de macOS se siente mejor (estilo Linear/Stripe/Vercel). En el repo nuevo, quitar Lenis del CDN del base.html del todo (no se usa).

### 4.4 Contrato JS↔CSS: mantener el prefijo `.mls-`
El JS busca selectores `.mls-` exactos. **No renombrar las clases** (a `.fee-` u otro) en esta entrega: rompería el contrato y multiplicaría el riesgo en el primer build. El prefijo `mls` es deuda cosmética de bajo riesgo; renombrar es housekeeping futuro opcional, no ahora.

### 4.5 KPIs: unidades escaladas (regla aprendida — aplica a páginas 3-6)
Cualquier cifra de **más de 5-6 dígitos** se expresa en el contador grande con **unidad escalada** (miles, millones, GWh, MWh, etc.), y el **valor exacto va en nota chica debajo** (`.ms-stat__trace`) para trazabilidad.
- NO poner números de 7 dígitos en tipografía display: rompen el layout (se enciman con el sufijo y el KPI vecino) y el counter scroll-driven puede mostrar valores intermedios confusos.
- Ejemplo aplicado (Medio Ambiente): `1,083,245.5 kWh` → contador **`1.08 GWh`** + nota *"Equivale a 1,083,245.5 kWh"*. La conversión debe verificarse y la cifra exacta nunca se pierde (cero invención, §1).

---

## 5. Arquitectura: las 6 páginas

Mapeo del árbol de navegación de EDUCA al contenido del IAS 2025:

1. **Modelo Sostenible** (home ASG / overview) — Hero + "Fibra Educa en números" (KPIs) + Estrategia (9 metas) + 3 bonos con barras de progreso vs SPT + Materialidad (12 temas + matriz) + Contribución ODS.
2. **Medio Ambiente** — Gestión ambiental + Certificaciones EDGE (10 inmuebles) + Energía y emisiones (33.86% renovable, serie 2020-2025) + Cambio climático (heatmap riesgos físicos SSP) + Agua + Residuos.
3. **Responsabilidad Social** (Entorno Social) — Bienestar colaboradores (42, 57% mujeres, paridad salarial) + Capacitación (620 hrs) + Salud y seguridad + plataforma Cuéntame.
4. **Vinculación con la Comunidad** (Fundación / impacto educativo) — Fundación + 874 becas + $58.7M + 297 egresados + distribución STEM/Salud + testimonio (Alyson Pérez).
5. **Gobernanza** (Gobierno Corporativo) — Estructura del fideicomiso + Comité Técnico (86% indep., 43% mujeres) + comités intermedios + Evaluación 360° + Ética/antifraude/PLD + Ciberseguridad.
6. **Contenido Descargable** — Informes 2020-2025 + Marco de Financiamiento + Segundas Opiniones. Página simple tipo galería.

Construcción página por página, validando con el responsable del proyecto antes de avanzar a la siguiente.

---

## 6. Checklist de limpieza: referencias cruzadas Montepío → Educa

El `base.html` y los archivos de Montepío están **contaminados de referencias a Fibra Educa de un clon anterior**, y a su vez de referencias a Montepío. Al portar, limpiar quirúrgicamente CADA una. Esta es la fuente del tipo de bug que ya se ha visto (ej. los `.mo` de Murano que revertían sin querer).

### 6.1 En base.html, eliminar / reemplazar:
- `theme-color` `#A6192E` (rojo Montepío) → `#23356B` (azul EDUCA).
- Favicon e imágenes `montepio/montepio-logo-*.png` → logos de EDUCA (ver §6.3).
- Textos meta de Montepío ("123 años reduciendo la vulnerabilidad económica...") → copy de EDUCA.
- Botones flotantes que apuntan a `FIBRA_EDUCA_CORPORATE_PRESENTATION...1Q25` → reemplazar por enlaces correctos (presentación/reporte vigente) o quitar.
- `og:site_name` "Montepío Luz Saviñón" → "Fibra Educa".
- Typekit `https://use.typekit.net/juf1irj.css` → ELIMINAR (usamos Google Fonts).
- Lenis CDN → ELIMINAR (desactivado).
- Todos los `<link>` a CSS legacy (§4.2) → eliminar; dejar solo design-system + home + media-query propio.
- `::selection` con `#74A7D1` → color de marca EDUCA.
- Strings i18n del menú ("Modelo ASG", etc.) → nombres de las 6 páginas de EDUCA.

### 6.2 Swap de tokens en montepio-design-system.css:
- `--mls-red-primary/secondary/deep/tint` → azules/verde de EDUCA.
- `--mls-gold/gold-deep` → verde acento `#59A971` (o naranja según uso).
- `--mls-font-display` Playfair → **Fraunces**.
- Revisar `.mls-kpi__delta--up` (#2F7A43) y `--down`: dejar verde EDUCA para up, naranja/azul para down.
- `*:focus-visible` outline y `::selection`: a color EDUCA.

### 6.3 Imágenes / logos de EDUCA disponibles (en `Ri.Educa/frontend/static/images/`):
- Marca: `Logo0.1.png` = lockup completo a COLOR (isotipo + "FIBRA EDUCA", para fondo claro → header, copiado al repo como `logo-educa-color.png`); `logo-educa-blanco.png` = lockup completo BLANCO (para fondo oscuro → footer/preloader); `Logo_educa.png` = SOLO isotipo (3 libros, casi cuadrado, no usar como logo de header); `isotipo.svg`/`Icono.png` = marca aislada (favicon/OG).
  - ⚠️ `logonegro.svg` **NO es de Fibra Educa — es el logo de "FIBRA MTY"** (otro emisor, heredado del clon). NO usarlo.
- Iconos ASG (302×302) en `sostenibilidad/`: `icono_energia`, `icono_agua`, `icono_becas`, `icono_certificaciones`, `icono_emisiones`, `icono_equidad`, `icono_independencia`, `icono_inquilino`, `icono_capacitacion`, etc. Reutilizables.
- Iconos ODS (100×100): `ods1`, `ods4`, `ods5`, `ods7`, `ods12`, `ods16` (+ versiones `-en`).
- Matriz de materialidad: `matriz_educa.png` (1147×689).
- **Fotos de becarios del sitio viejo (mel/nat/ame/aldo/itzel/yul) son de 2024.** Preferir las fotos del IAS 2025 (extraídas del PDF a `ias2025_assets/`), que incluyen la generación 2025 y la becaria Alyson Pérez (con testimonio nuevo).

> Regla: imágenes de personas/eventos → del IAS 2025 (actuales). Logos e iconos de marca → del repo EDUCA (no caducan). Nunca texto ni cifras del sitio viejo.

> **Regla de integración (aprendida — aplica a páginas 3-6):** las fotos se **integran a un dato o sección** (fondo con contenido encima, o pareada con el dato que prueban), **nunca solas como decoración en un cuadro aislado**. Toda foto de contenido (no-hero) va contenida: ancho máx. + `max-height` ~360-420px + `object-fit: cover` (ver `.ma-figure`), nunca a sangre completa ni como banda gigante. Si una imagen no está anclada a información que **pruebe, dé escala o humanice**, no se incluye.

> **Regla de heros (aplica a las 6 páginas):** todos los heros llevan **imagen de fondo** con tratamiento consistente — overlay azul de marca fuerte, imagen como **textura de fondo** (no nítida protagónica) y gradiente que funde la foto con el contenido. **Ningún hero queda en degradado plano.** Se permite **REPETIR fotos** entre páginas (mejor una buena toma repetida que una mediocre única). Reparto:
> | Página | Foto de hero |
> |--------|--------------|
> | Modelo Sostenible | UNIDEP fachada (`educa-unidep-fachada.jpg`) |
> | Medio Ambiente | paneles aérea (`educa-paneles-solares-aerea.jpg`) ✓ ya aplicada |
> | Responsabilidad Social | ULA campus (`educa-ula-campus.jpg`) |
> | Comunidad | grupal graduación (`educa-graduacion-2025-grupal.jpg`) — overlay fuerte, **sin zoom a caras** |
> | Gobernanza | UNIDEP fachada o capilla (`educa-inmueble-capilla-paneles.jpg`) |
> | Descargables | paneles o UNIDEP |
>
> Las fotos de personas siguen restringidas a la **grupal de graduación sin zoom**; ningún otro retrato/primer plano.

---

## 7. Flujo de trabajo
1. Arquitectura y briefs: se definen fuera (con el asesor) y se entregan como prompts/briefs por página.
2. Implementación: Claude Code, en este repo, con `montepio-esg` y `Ri.Educa` como carpetas hermanas de referencia.
3. Deploy: Heroku desde MacBook (zsh). Protocolo de caché: hard-reload (⌘⇧R + esperar 3s) antes de juzgar el estado del CSS.
4. Validación página por página antes de avanzar.

## 8. Deploy notes (Heroku)
- Si se usa i18n con gettext: Heroku NO corre `compilemessages`. El `.mo` binario debe commitearse a git en cada deploy o el chrome en español revierte a los msgids en inglés (gotcha visto en Murano). Evaluar si este sitio necesita i18n o si arranca solo en español.
