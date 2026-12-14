# Catálogo móvil

SPA de React y Vite para consultar un catálogo de dispositivos móviles, abrir sus fichas y añadir una configuración a la cesta.

## Ejecutar en local

Requiere Node.js 22.14 o superior y npm.

```sh
npm ci
npm start
```

Abre la URL que imprime Vite. El catálogo y la cesta requieren conexión con la API de la prueba.

| Comando | Uso |
| --- | --- |
| `npm start` | Servidor de desarrollo |
| `npm test` | Pruebas automatizadas con respuestas simuladas |
| `npm run lint` | Comprobación de código |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Vista previa local de la compilación |

## Funcionamiento

- `/` muestra el catálogo y permite filtrar por marca o modelo en tiempo real.
- `/product/:id` muestra las especificaciones y las opciones de color y almacenamiento.
- El catálogo y cada ficha se guardan por separado en `localStorage` durante una hora. Las respuestas inválidas se descartan.
- El contador de la cesta muestra el valor devuelto por la API y se conserva al recargar.
- Para servir `dist/` en producción, configura el servidor para responder con `index.html` al abrir una ruta de cliente como `/product/:id`.

La API de la prueba está en [itx-frontend-test.onrender.com](https://itx-frontend-test.onrender.com/).
