# Arquitectura

Un proceso Node.js sirve HTML y recursos estáticos. El renderizado en servidor entrega nombres, atributos y enlaces en la primera respuesta y permite que un buscador o lector de pantalla recorra las fichas. Las URL conservan los filtros y la pestaña seleccionada. Las decisiones de selección se ejecutan sobre el índice normalizado.

```mermaid
flowchart LR
    U[Navegador] --> N[Nginx HTTP o HTTPS]
    N --> S[Node.js · páginas y rutas]
    S --> R[Repositorio de operadores]
    R --> C[Caché en memoria]
    R --> H[HellaAPI]
    R --> F[Copia EN local]
    U --> A[HellaAssets · imágenes]
    U --> L[localStorage · favoritos]
```

## Alcance y decisiones

- El MVP cubre inicio, catálogo, fichas, comparación de dos a cuatro operadores y favoritos. Las estadísticas de inicio se calculan sobre el índice servido.
- Evaluamos React/Next, Tailwind y TanStack Query. Las interacciones se reducen a formularios, selección y guardado local. HTML en servidor, CSS con tokens y un módulo de navegador permiten entregar estas funciones con unos pocos KB de JavaScript y cero dependencias de ejecución.
- El BFF centraliza timeouts, proyección, validación y recuperación. Su contrato de salida se describe en `src/contracts.d.ts`. La validación en ejecución protege los campos críticos de identidad y los contenedores de detalle. El fichero de tipos documenta la interfaz y el proyecto utiliza JavaScript ES modules.
- La caché es por proceso. Una sola instancia satisface el alcance. Los favoritos pertenecen al origen del navegador. El proceso no mantiene cuentas o sesiones.
- El código HTML escapa valores externos. El router limita las rutas estáticas y la forma de los identificadores. La política CSP permite scripts locales y gráficos del repositorio de HellaOrg. Nginx comprime el HTML, JavaScript y CSS. systemd ejecuta Node.js como usuario terra-index en loopback.
- El CSS reserva la geometría de los avatares. El índice pagina en grupos de 24, las imágenes secundarias cargan de forma diferida y el formulario de búsqueda aplica debounce, cancela solicitudes superadas y señala la carga con `aria-busy`.
- Riesgos operacionales: servicio comunitario externo, cambios de contrato, antigüedad de la copia, disponibilidad independiente del alojamiento gráfico y fallo de la instancia única. Consulta las condiciones de uso del titular antes de publicar en tu dominio.

## Extensiones

Se puede añadir una herramienta de renovación de la copia respaldada por HellaAPI, un sitemap generado para un dominio configurado y telemetría de Core Web Vitals con consentimiento cuando exista tráfico real.
