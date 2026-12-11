# CS2 Wiki

Wiki estática hecha con HTML, CSS y JavaScript. No necesita instalar dependencias para navegar por ella.

## Artículos destacados

Entra como administrador y marca o desmarca la columna **Destacado** del listado de artículos. Puedes combinar el buscador y las categorías con el filtro **Solo destacados**. Desde la portada, **Gestionar destacados** abre directamente esa selección.

Los cambios se guardan al instante en el mismo navegador, igual que las demás ediciones de esta wiki. También puedes usar **Destacar en la portada** al crear o editar un artículo. La selección se mantiene al recargar la web y sus catálogos.

## Precios del Mercado de Steam

`precios-steam.js` contiene referencias de ventas de Steam publicadas por [CSGO Trader](https://csgotrader.app/prices/), convertidas de USD a EUR con las divisas de la misma fuente. Son referencias periódicas, no ofertas en tiempo real ni precios de BUFF Market. Los enlaces de compra abren el mercado correspondiente.

El actualizador conserva los nombres exactos y las variantes de desgaste, StatTrak y Souvenir. Para cada objeto toma el periodo disponible más reciente: 24 horas, 7 días, 30 días, 90 días o última venta histórica. La fecha que muestra la página corresponde a los datos del proveedor, no a la hora de abrir la web.

El workflow **Actualizar precios de Steam** consulta las fuentes a las 00:17, 06:17, 12:17 y 18:17 UTC. GitHub puede retrasar estas ejecuciones. Actualiza el archivo de datos y su versión de caché en `index.html` si hay cambios y solicita una nueva publicación en GitHub Pages. No cambia el diseño de la página.

Para activarlo:

1. Integra esta rama en la rama predeterminada del repositorio (`main`). GitHub solo ejecuta los horarios desde esa rama.
2. En **Settings → Pages**, mantén **Deploy from a branch**, `main` y **/(root)**. El workflow comprueba esa configuración antes de guardar nada; no cambia los ajustes del repositorio.
3. En **Actions → Actualizar precios de Steam → Run workflow**, selecciona `main` para ejecutar una actualización manual si la necesitas antes del siguiente horario. El primer push que integra el workflow también lo ejecuta.

No se necesitan claves de API ni secretos adicionales. Los permisos de escritura del token automático se limitan al trabajo que guarda los datos y solicita la publicación. Si las reglas del repositorio impiden que ese token haga push, el trabajo fallará sin saltarse esas reglas.

Si una descarga falla, las divisas son incorrectas, los datos retroceden en el tiempo o desaparecen más del 20 % de las referencias anteriores, no se guarda ningún cambio. También se rechazan fuentes con más de siete días de antigüedad. La web sigue mostrando la última copia válida y su fecha. Un fallo de publicación se puede reintentar ejecutando de nuevo el workflow.

GitHub puede desactivar los horarios tras 60 días sin actividad en un repositorio público. Se pueden volver a activar desde **Actions**.

Para comprobar o actualizar manualmente desde una copia local con Node.js 24:

```sh
node --test scripts/actualizar-precios.test.mjs
node scripts/actualizar-precios.mjs --check
node scripts/actualizar-precios.mjs
```

Las dos fuentes públicas son:

- [Precios de Steam](https://prices.csgotrader.app/latest/steam.json)
- [Cambio de divisas](https://prices.csgotrader.app/latest/exchange_rates.json)
