# Taller de Estudio: mmg

**Versión 1.03.00**

Cuaderno de estudio con IA para ESO y Bachillerato (de 14 años en adelante). Uso personal y familiar.

Subes tus apuntes (texto, fotos, PDF, Word o dictado) y la app genera resumen, esquema, mapa mental, diagrama y fichas. También te hace preguntas, las corrige explicando el porqué y vuelve a preguntarte lo que no dominas. Incluye:

- repaso espaciado y mapa de dominio;
- corrección de ejercicios a partir de una foto;
- simulacros de examen, también en papel;
- plan de exámenes, pomodoro y progreso;
- perfiles para la familia e informe semanal.

## Abrir y usar

- **Pregunta un tema:** en Hoy, escribe o dicta cualquier tema y la app trae la explicación de Vikidia (más fácil, la que se usa por defecto en 1º y 2º ESO) o de Wikipedia (más a fondo). No usa IA ni necesita clave: solo internet. Funciona en la web de GitHub Pages y en la app instalada; dentro de Claude no, porque allí la app no puede conectarse a otras webs. Puedes leer el artículo completo, escucharlo o guardarlo como apunte.
- **Hacer fotos:** en Apuntes y en «Ejercicio de tu cuaderno», el botón «📷 Hacer foto» abre la cámara; puedes hacer varias páginas seguidas.
- **Dentro de Claude** (web o app del móvil): la IA funciona sin configurar nada.
- **Instalada desde GitHub Pages** (móvil u ordenador): la IA necesita una clave propia de la API de Anthropic. La clave se crea en console.anthropic.com, se paga por uso y se pone en *Hoy → Temas varios → Ajustes → Usar la app fuera de Claude*. La clave se guarda solo en ese dispositivo.

## Publicar en GitHub Pages

1. Crea un repositorio, por ejemplo `taller-estudio`.
2. Sube **todo el contenido de este ZIP** a la raíz del repositorio, incluidos `.nojekyll` y la carpeta `src`.
3. En el repositorio: *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main / (root) → Save*.
4. Al cabo de un minuto la app está en `https://TU-USUARIO.github.io/taller-estudio/`.

## Instalar en el móvil o el ordenador

- **Android (Chrome):** abre el enlace y pulsa *Instalar* (o menú ⋮ → *Instalar aplicación*). También aparece un botón en *Ajustes → Instalar la app*.
- **iPhone / iPad (Safari):** botón Compartir → *Añadir a pantalla de inicio*.
- **Ordenador (Chrome o Edge):** icono de instalar en la barra de direcciones, o menú → *Instalar Taller de Estudio*.

Una vez instalada, los apuntes, las fichas y el repaso funcionan sin conexión. La IA y el dictado necesitan internet.

## Tus datos

Todo se guarda en el dispositivo (en el navegador). No hay servidor ni cuenta. Para pasar los datos a otro dispositivo o no perderlos, usa *Ajustes → Copia de seguridad* (descargar copia o copiar código).

## Actualizar la versión

1. Cambia `APP_VER` en `index.html` (también en `src/p2.js`) y `VERSION` en `sw.js` al mismo número, con el formato `1.00.00`.
2. Sube los archivos cambiados al repositorio.
3. Las apps instaladas se actualizan solas la próxima vez que se abren con conexión. Si no ves los cambios, cierra la app del todo y vuelve a abrirla.

La carpeta `src` contiene las partes del código: `src/build.sh` las une en `index.html`.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app completa |
| `manifest.webmanifest` | Nombre, icono y colores para instalarla |
| `sw.js` | Funcionamiento sin conexión y actualizaciones |
| `favicon.svg`, `icon-*.png`, `apple-touch-icon.png` | Iconos |
| `.nojekyll` | Indica a GitHub Pages que publique los archivos tal cual |
| `src/` | Código fuente por partes |
