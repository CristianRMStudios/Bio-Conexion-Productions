CONEXIÓN STUDIOS — WEB V1
========================

Estructura:
- index.html
- css/style.css       (diseño base)
- css/styles.css      (animaciones y liquid glass)
- js/functions.js     (menú, efectos, sonido y reproductor)

Cómo abrir:
1. Descomprime la carpeta.
2. Mantén las carpetas css y js junto a index.html.
3. Abre index.html en Chrome, Edge o Firefox.

Icono de pestaña:
- El icono actual está en assets/studio-logo.svg.
- Para cambiarlo, reemplaza ese archivo por tu icono SVG.
- También puedes cambiar href="assets/studio-logo.svg" en index.html por otra ruta.
- Apple/touch usa assets/Imagenes/logo.jpeg; cambia el link rel="apple-touch-icon" si quieres otro icono móvil.

Foto de perfil y banner (personalización interna):
- El inicio incluye una foto de perfil sobre un banner de vídeo.
- Los controles visibles se eliminaron para mantener el diseño limpio.
- Para cambios permanentes, coloca tu foto en assets/profile.jpg y tu vídeo en assets/banner.mp4.
- Cambia el src de #profilePhoto y el source de #heroVideo en index.html por esas rutas.
- Usa un vídeo H.264 MP4 o WebM, sin audio, 1080p como máximo y comprimido.
- El vídeo se pausa cuando sale de pantalla o la pestaña queda oculta, y se reanuda al volver.

Reproductor:
- Las tres pistas demo están sin archivo para evitar solicitudes externas fallidas.
- Las pistas visibles usan SoundHelix como referencia pública para probar reproducción inmediata.
- Al hacer clic en una pista, el reproductor carga y reproduce esa referencia.
- Reemplaza cada src de referencia por archivos de audio que tengas derecho a publicar.
- El reproductor permite play/pause, anterior/siguiente, progreso, volumen y lista EP/Álbum.
- En functions.js:
  - `title` = nombre de la canción.
  - `artist` = artista / descripción.
  - `duration` = duración visible.
  - `src` = ruta/URL del audio real.
  - `cover` = letra/símbolo de miniatura.
  - `coverUrl` = ruta/URL de la portada.
- `INTERNAL_RELEASE_TEMPLATE` es una plantilla vacía solo para código.
- `INTERNAL_RELEASES` contiene ep/album/single vacíos y no se muestra.
- No agregues datos a INTERNAL_RELEASES si deseas que no aparezcan en la página.
- La portada del reproductor y las miniaturas de Discography usan imágenes de referencia.
- Al cambiar de pista/release, la portada cambia y el entorno cromático de Música se adapta al color promedio.
- Los colaboradores usan credenciales con foto, nombre, rol y marca de agua.
- El color de cada credencial se deriva de su foto cuando el navegador permite leerla.

Personalización pendiente:
- Sustituye enlaces genéricos de redes por los perfiles oficiales.
- Sustituye el contenido de ejemplo por portadas, nombres y fotos reales.
- Añade los perfiles y fotografías reales de colaboradores.
- Las imágenes y el vídeo remotos actuales son referencias visuales de demostración.
- El formulario final abre Gmail con la solicitud preparada.
- Gmail debe estar iniciado y el usuario pulsa Enviar para entregar la solicitud.
- La dirección actual de destino es cristian970miguel@gmail.com.

Rendimiento y accesibilidad:
- IntersectionObserver para revelar secciones y pausar vídeo fuera de pantalla.
- Respeta prefers-reduced-motion.
- Sonido de interfaz apagado por defecto y activable por el visitante.
- El vídeo va muted para cumplir las políticas de autoplay de navegadores.
