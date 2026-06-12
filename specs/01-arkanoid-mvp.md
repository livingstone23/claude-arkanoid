# SPEC 01 — MVP jugable de Arkanoid

> **Status:** Approved · **Depends on:** — · **Date:** 2026-06-12
> **Objective:** Construir el núcleo jugable de Arkanoid: paleta (teclado + mouse), bola, nivel único de bloques de un golpe, 3 vidas, score en pantalla, pantallas de inicio y game over, sonidos y explosiones animadas.

## Scope

**In:**

- `index.html` — punto de entrada que carga los scripts y el canvas.
- `game.js` — toda la lógica del juego (loop, física, input, render, estados).
- Paleta controlada por teclado (flechas izquierda/derecha) y mouse/touchpad.
- Bola con rebote en paredes, techo, paleta y bloques.
- Nivel único con disposición fija de bloques (7 colores, 1 golpe cada uno).
- 3 vidas; perder una al que la bola caiga por el fondo.
- Score visible en pantalla (incrementa al romper bloques).
- Pantalla de inicio con botón/tecla para comenzar.
- Pantalla de Game Over (vidas agotadas) y pantalla de You Win (todos los bloques rotos), ambas con opción de reiniciar.
- Animación de explosión al romper un bloque (4 frames del spritesheet, 150 ms).
- Sprites del `assets/spritesheet.js` para paleta, bola y bloques.

**Out of scope (para specs futuros):**

- Múltiples niveles.
- Highscores persistidos (localStorage).
- Power-ups.
- Bloques que requieren más de un golpe.
- Velocidad de bola variable.
- Responsive / mobile.
- Pantalla de pausa.
- Sonidos.

## Data model

```js
// Dimensiones fijas del canvas
const CANVAS_W = 480;
const CANVAS_H = 640;

// Estado global
const state = {
  screen: 'start',   // 'start' | 'playing' | 'gameover' | 'win'
  score: 0,
  lives: 3,
};

// Paleta
const paddle = {
  x: 200,   // borde izquierdo, en px
  y: 580,   // borde superior, fijo
  w: 80,
  h: 14,
  speed: 6, // px/frame (teclado)
};

// Bola
const ball = {
  x: 240,  // centro
  y: 560,
  size: 12,
  vx: 3,   // px/frame
  vy: -3,
};

// Bloque individual (generado al inicio)
// { x, y, w, h, color, alive }

// Layout de bloques
const BLOCK_COLS       = 10;
const BLOCK_ROWS       = 7;   // uno por color
const BLOCK_W          = 44;
const BLOCK_H          = 16;
const BLOCK_GAP        = 4;
const BLOCKS_OFFSET_X  = 8;   // margen lateral
const BLOCKS_OFFSET_Y  = 80;  // margen superior

// Explosión activa
// { x, y, w, h, color, frame, startTime }
// array de explosiones simultáneas en curso
```

Convenciones:
- Coordenadas: origen top-left.
- Velocidades en px/frame (loop a ~60 fps).
- `ball.x` / `ball.y` representan el centro de la bola.

## Implementation plan

1. **Esqueleto HTML + JS.** Crear `index.html` con un `<canvas id="game">` y los `<script>` tags para `assets/spritesheet.js` y `game.js`. Crear `game.js` con las constantes, el estado inicial y un loop vacío (`requestAnimationFrame`). Verificación: abrir `index.html` en el navegador no produce errores en consola y muestra un canvas negro.

2. **Pantalla de inicio.** Renderizar texto "ARKANOID" y "Press Space or Click to Start" sobre el canvas. Detectar `Space` y `click` para pasar `state.screen` a `'playing'`. Verificación: el texto se ve; al pulsar Space el canvas queda listo para el juego.

3. **Paleta.** Renderizar la paleta con `drawSprite(ctx, 'paddle', ...)`. Mover con flechas izquierda/derecha (`speed = 6 px/frame`) y con `mousemove` (centrar paleta en el cursor). Clampear para que no salga del canvas. Verificación: la paleta se mueve con ambos métodos sin salir de los bordes.

4. **Bola: movimiento y rebote en paredes.** Renderizar la bola con `drawSprite(ctx, 'ball', ...)`. Actualizar posición por `vx`/`vy` cada frame. Rebotar en pared izquierda, derecha y techo (invertir componente correspondiente). Verificación: la bola rebota en las tres paredes sin atravesarlas.

5. **Colisión bola–paleta y pérdida de vida.** Si la bola toca la paleta, invertir `vy` y ajustar `vx` según la distancia al centro (rebote con ángulo). Si la bola cae por el fondo, restar una vida y reposicionar bola+paleta al centro. Verificación: la paleta devuelve la bola; perder la bola decrementa el contador de vidas visible.

6. **Nivel de bloques.** Generar el array de bloques al iniciar partida: 7 filas × 10 columnas, cada fila con su color según el orden `['red','cyan','green','magenta','yellow','hotpink','gray']`. Renderizar solo los bloques con `alive = true`. Verificación: los 70 bloques aparecen en pantalla con sus colores correctos.

7. **Colisión bola–bloque.** AABB entre la bola y cada bloque `alive`. Al colisionar: marcar `alive = false`, invertir la componente de velocidad adecuada, sumar 10 puntos al score. Mostrar el score en pantalla (esquina superior). Verificación: golpear un bloque lo elimina y suma puntos.

8. **Animación de explosión.** Al romper un bloque, añadir `{ x, y, w, h, color, frame:0, startTime:now }` al array de explosiones. En el loop, avanzar el frame según `EXPLOSION_DURATION / 4` ms por frame (total 150 ms, 4 frames) usando `drawFrame`. Eliminar la entrada cuando termina. Verificación: al romper un bloque se ve la animación de 4 frames antes de que desaparezca.

9. **Pantallas de Game Over y You Win.** Si `lives === 0` → `state.screen = 'gameover'`. Si todos los bloques tienen `alive === false` → `state.screen = 'win'`. Renderizar cada pantalla con el score final y texto "Press Space or Click to Restart". Al reiniciar, resetear todo el estado. Verificación: agotar vidas muestra Game Over; romper todos los bloques muestra You Win; reiniciar vuelve a la pantalla de inicio.

## Acceptance criteria

- [ ] Abrir `index.html` en el navegador no produce errores en consola.
- [ ] La pantalla de inicio muestra texto y responde a Space y click para iniciar.
- [ ] La paleta se mueve con flechas izquierda/derecha sin salir del canvas.
- [ ] La paleta sigue el cursor del mouse sin salir del canvas.
- [ ] La bola rebota en la pared izquierda, derecha y techo sin atravesarlas.
- [ ] La bola rebota en la paleta con ángulo variable según el punto de impacto.
- [ ] Al caer la bola por el fondo, el contador de vidas disminuye en 1.
- [ ] Al llegar a 0 vidas se muestra la pantalla de Game Over con el score final.
- [ ] Los 70 bloques (7 filas × 10 columnas) aparecen en pantalla con sus colores correctos.
- [ ] Golpear un bloque lo elimina y suma 10 puntos al score visible.
- [ ] Al romper un bloque se reproduce la animación de explosión de 4 frames (150 ms).
- [ ] Al romper todos los bloques se muestra la pantalla de You Win con el score final.
- [ ] Desde Game Over o You Win, Space o click reinicia la partida desde la pantalla de inicio.

## Decisions

- **Sí:** Un solo `game.js` sin módulos. Sin bundler, múltiples archivos requieren más `<script>` tags y coordinación manual innecesaria para un MVP.
- **Sí:** Canvas fijo 480×640 px. El spritesheet usa coordenadas absolutas; responsive añade complejidad sin beneficio en esta etapa.
- **Sí:** Velocidad de bola constante (`vx=3, vy=-3`). Fácil de ajustar post-MVP; velocidad variable va en otro spec.
- **Sí:** Input teclado + mouse. No hay costo extra y mejora la jugabilidad inmediatamente.
- **Sí:** Animación de explosión incluida. El spritesheet ya tiene los 4 frames por color; ignorarlos sería desperdiciar el asset.
- **No:** Sonidos. Decidido fuera del MVP para reducir alcance; los assets quedan disponibles para un spec futuro.
- **No:** Highscores persistidos. localStorage va en un spec separado.
- **No:** Múltiples niveles, power-ups, bloques multi-golpe, velocidad variable, responsive, pausa. Todos diferidos a specs futuros.
- **No:** Pantalla de pausa. No fue mencionada como necesaria para el MVP jugable mínimo.

## What is **not** in this spec

- Sonidos (disponibles en `assets/sounds/` para un spec futuro).
- Highscores persistidos entre sesiones.
- Múltiples niveles.
- Power-ups.
- Bloques que requieren más de un golpe.
- Velocidad de bola variable.
- Pantalla de pausa.
- Diseño responsive / soporte mobile.

Cada uno de estos, si llega a implementarse, va en su propio spec.
