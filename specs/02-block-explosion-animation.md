# SPEC 02 — Animación de explosión al destruir bloques

> **Status:** Implemented · **Depends on:** 01-arkanoid-mvp · **Date:** 2026-06-12
> **Objective:** Documentar e implementar la animación de explosión de 4 frames
> que se reproduce al destruir un bloque, usando los frames del spritesheet.

## Scope

**In:**
- `game.js` — array `explosions[]`, función `updateAndDrawExplosions()`, integración en `checkBlockCollisions()`.
- `assets/spritesheet.js` — constantes `EXPLOSION_FRAMES` y `EXPLOSION_DURATION` ya definidas.

**Out of scope:**
- Partículas o efectos más allá del spritesheet.
- Bloques multi-golpe (parpadeo previo).

## Data model

```js
// Entrada del array de explosiones activas
// { x, y, w, h, color, startTime }
// x, y: posición del bloque destruido (top-left)
// w, h: dimensiones del bloque
// color: clave para EXPLOSION_FRAMES (e.g. 'red', 'cyan')
// startTime: performance.now() en el momento del impacto

let explosions = [];

// Constantes del spritesheet (definidas en assets/spritesheet.js)
// EXPLOSION_DURATION = 150  (ms totales de la animación)
// EXPLOSION_FRAMES[color] = array de 4 frames { sx, sy, sw, sh }
```

## Implementation plan

1. **Array de explosiones.** Declarar `let explosions = []` en el scope global de `game.js`. Verificación: la variable existe sin errores en consola.

2. **Spawn al destruir bloque.** En `checkBlockCollisions()`, al marcar `b.alive = false`, hacer push de `{ x: b.x, y: b.y, w: b.w, h: b.h, color: b.color, startTime: performance.now() }`. Verificación: romper un bloque añade una entrada al array.

3. **Render y limpieza usando el spritesheet.** En `updateAndDrawExplosions()`, cada frame: calcular `elapsed = now - e.startTime`; si `elapsed >= EXPLOSION_DURATION` descartar; si no, calcular `frame = Math.floor(elapsed / (EXPLOSION_DURATION / 4))` y llamar `drawFrame(ctx, EXPLOSION_FRAMES[e.color][frame], e.x, e.y, e.w, e.h)`. Los frames vienen de `EXPLOSION_FRAMES[color]` definido en `assets/spritesheet.js` — nunca usar primitivas de canvas. Verificación: la animación de 4 frames se ve al romper un bloque y desaparece al terminar.

4. **Integración en el loop.** Llamar `updateAndDrawExplosions()` dentro del bloque `'playing'` del loop principal. Verificación: el juego sigue corriendo sin errores tras romper varios bloques seguidos.

## Acceptance criteria

- [x] Al romper un bloque aparece una animación de 4 frames en su posición.
- [x] El color de la animación corresponde al color del bloque destruido.
- [x] La animación dura exactamente 150 ms y desaparece al terminar.
- [x] Múltiples explosiones simultáneas se renderizan sin interferencia.
- [x] El array `explosions` queda vacío cuando no hay animaciones activas.

## Decisions

- **Sí:** Usar `drawFrame` + `EXPLOSION_FRAMES` del spritesheet para cada frame de la animación. Los assets ya existen; no tiene sentido dibujar con primitivas de canvas.
- **Sí:** Usar `performance.now()` para medir el tiempo. Garantiza precisión independiente del framerate.
- **Sí:** Array mutable filtrado cada frame. Simple y sin overhead para la cantidad máxima de explosiones simultáneas posible (70).
- **No:** Sonido. Fuera del alcance de este spec.
