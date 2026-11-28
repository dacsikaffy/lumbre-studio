# Experimentos: qué hace que un video funcione

Cada video es un experimento. Se etiqueta con unos pocos **atributos** y se miden sus números a las **72 h** en cada plataforma. Con ~20 videos, `npm run stats -- report` agrupa por atributo y muestra qué funciona con medianas, no con corazonadas.

## Atributos (columnas de `metrics/videos.csv`)

| Atributo | Valores |
|---|---|
| `series` | `persona-elegida` · `dios-por-que` · `pruebas-amor` · `preparacion` · (nuevas cuando aparezcan) |
| `hook` | `question` ("¿Por qué Dios…?") · `list-jamas` ("…jamás te hará estas 3 cosas") · `identity-si-eres` ("Si eres…") · `claim` ("Una puerta cerrada casi nunca es un castigo") |
| `cta` | `share` ("envíaselo a esa amiga") · `FE` (palabra clave → tienda) · `declaration` ("escribe Confío") |
| duración | se lee sola: `<35 s` · `35–50 s` · `>50 s` |

## Reglas

1. **Cambia 1–2 cosas por video**, no todo a la vez; así se sabe qué movió el resultado.
2. **Mide a las 72 h**, siempre igual: vistas, me gusta, comentarios, compartidos, guardados, tiempo medio, % completo, seguidores.
3. **Mira tasas** (compartidos/vistas, seguidores/vistas, % visto), no vistas brutas: un viral distorsiona.
4. Un grupo con menos de 3 videos es una pista, no una conclusión.

## Plan de los próximos 20 videos

Alterna **crecimiento** (CTA `share`) y **venta** (CTA `FE`), y rota el gancho y la serie para que cada combinación salga varias veces. Cada 4.º video es largo (50–65 s), que en TikTok dio más seguidores y en FB más tiempo total.

| # | Objetivo | CTA | Gancho | Serie | Duración |
|---|---|---|---|---|---|
| 1 | crecer | share | question | dios-por-que | 25–35 s |
| 2 | vender | FE | list-jamas | persona-elegida | 25–35 s |
| 3 | crecer | share | claim | pruebas-amor | 25–35 s |
| 4 | crecer | share | list-jamas | persona-elegida | **50–65 s** |
| 5 | vender | FE | question | dios-por-que | 25–35 s |
| 6 | crecer | share | identity-si-eres | preparacion | 25–35 s |
| 7 | vender | FE | claim | pruebas-amor | 25–35 s |
| 8 | crecer | share | question | persona-elegida | **50–65 s** |
| 9 | vender | FE | identity-si-eres | preparacion | 25–35 s |
| 10 | crecer | share | list-jamas | dios-por-que | 25–35 s |
| 11 | vender | FE | question | persona-elegida | 25–35 s |
| 12 | crecer | share | claim | dios-por-que | **50–65 s** |
| 13 | vender | FE | list-jamas | pruebas-amor | 25–35 s |
| 14 | crecer | share | identity-si-eres | persona-elegida | 25–35 s |
| 15 | vender | FE | claim | preparacion | 25–35 s |
| 16 | crecer | share | question | pruebas-amor | **50–65 s** |
| 17 | vender | FE | identity-si-eres | dios-por-que | 25–35 s |
| 18 | crecer | share | list-jamas | preparacion | 25–35 s |
| 19 | vender | FE | question | preparacion | 25–35 s |
| 20 | crecer | share | claim | persona-elegida | 25–35 s |

Si a mitad de camino un atributo gana con claridad (p. ej. `question` duplica las vistas en 3+ videos), se usa más y se reemplaza el que pierde.

## Comandos

```
npm run stats -- video <Id> <fecha> <serie> <gancho> <cta> [notas]
npm run stats -- add <Id> <fb|tt|ig|yt> <horas> views=.. likes=.. comments=.. shares=.. saves=.. watch=<s> pct=<% visto> done=<% completo> follows=..
npm run stats -- report [fb|tt]
```

O manda capturas de las estadísticas a las 72 h y Claude las registra.
