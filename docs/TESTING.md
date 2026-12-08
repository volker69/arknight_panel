# Verificación

Resultados del workspace del 7 de diciembre de 2026 con Node 24.17.0.

| Comprobación | Resultado |
|---|---|
| `npm test` | 12 pruebas aprobadas. Incluyen contrato real proyectado de Hellagur, caché, deduplicación, último valor válido, modo de respaldo, filtros, URL de imágenes, favoritos y rutas HTTP |
| Integración del servidor | Se invocó el handler HTTP con solicitudes y respuestas en memoria. Se verificaron inicio, catálogo, favoritos, comparación, pestañas, estáticos, HEAD, 404 y 405 |
| Datos | Se comprobaron claves únicas, fases y referencias gráficas de los 401 operadores del respaldo |
| Contrato público | Se inspeccionaron mediante web las respuestas JSON de Hellagur y de la búsqueda de arquetipo Musha. La fixture contiene una proyección de campos reales. Se verificaron los PNG de Exusiai y la ilustración E2 de Texas mediante GitHub |
| `npm run build` | Build correcto. Ejecuta node --check y produce dist/. Se importaron los módulos desde dist y se renderizaron inicio, catálogo y ficha |
| HTML y accesibilidad estática | En las tres páginas de producción se comprobaron idioma ES, un h1 y main, nombres de botones y campos, atributos alt e identificadores únicos con lxml |
| Peso con gzip | Inicio 2477 bytes de HTML, primera página de catálogo 4737, ficha de Exusiai 1412. CSS 3884 y JS 1305 bytes. Mediciones sobre respaldo, excluyen PNG remotos |
| User Data (8 de diciembre) | Sintaxis sh y salida temprana con REPO_URL pendiente comprobadas |
| `npm run test:browser` | El entorno devuelve EPERM al escuchar en 127.0.0.1. Los flujos E2E y las medidas visuales responsive quedan pendientes |
| `npm run test:live` | El proceso Node entró en respaldo. La terminal no resolvió awedtan.ca. Queda pendiente la verificación HTTP de extremo a extremo desde un host con red |
| EC2 | El primer arranque con cloud-init, systemd y Nginx queda pendiente de validación en una instancia real |

El tamaño transferido depende de la compresión del proxy y de las imágenes seleccionadas. Los valores anteriores no son una medición de LCP, INP o CLS. La comprobación estática de accesibilidad no sustituye una prueba con lector de pantalla.

## Reproducir

```bash
npm test
npm run build
npm run test:live
sh -n scripts/ec2-user-data.sh
# En la instancia, cuando termine cloud-init
curl -fsS http://127.0.0.1/healthz
```

Para ejecutar el E2E instala Playwright únicamente en el entorno de pruebas y su Chromium. El servidor de prueba usa la copia EN real y simula la indisponibilidad de los recursos gráficos para comprobar el comportamiento degradado:

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
```

El recorrido prueba tres anchos de inicio (360, 768 y 1440 px), persistencia de favoritos, filtros, lista, comparación y apertura de estadísticas. Admite CHROME_BIN para un Chromium instalado. Para medir la experiencia con los PNG reales, usa un navegador con red, abre una ficha y revisa Network, Lighthouse móvil y Accessibility. Repite con CPU y red limitadas y navega sólo con teclado. Las métricas de campo requieren usuarios reales.
