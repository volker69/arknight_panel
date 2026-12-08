# Sistema de diseño

**Terra Index** usa un emblema triangular propio, paneles de archivo industrial y una jerarquía que da prioridad a nombre, rareza y clase. La portada muestra una ilustración del juego enlazada a HellaAssets. Las cuatro fichas destacadas presentan Exusiai, SilverAsh, Amiya y Texas cuando figuran en el catálogo vigente.

| Token en public/style.css | Uso | Valor |
|---|---|---|
| --bg | Fondo general | #101215 |
| --panel | Superficies y expedientes | #191c20 |
| --line | Separadores | #363a3e |
| --ink | Texto principal | #f3f2ee |
| --muted | Texto secundario | #b0b4b8 |
| --accent | Acción, navegación y foco contextual | #ff8848 |
| --sans | Texto y titulares | Barlow, Arial Narrow, Arial y sans-serif |
| --mono | Índices, etiquetas e identificadores | IBM Plex Mono y monoespaciadas del sistema |

La pila tipográfica aprovecha fuentes locales. Los componentes compartidos incluyen cabecera, buscador global, tarjeta, marcador de favorito, estrellas con texto accesible, iconos de las ocho clases, panel, botón, pestañas enlazables y estado vacío.

Las tarjetas pasan de cuatro a dos columnas. El listado presenta un registro por fila. La navegación móvil mantiene las cuatro rutas visibles, las tablas extensas desplazan horizontalmente y los controles tienen foco visible. El estado de favorito combina relleno, color y aria-pressed. La interfaz respeta prefers-reduced-motion. Un filtro pendiente atenúa los resultados y utiliza aria-busy. La lectura inicial viene en HTML.
