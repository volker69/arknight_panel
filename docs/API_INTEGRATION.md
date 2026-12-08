# Integración con HellaAPI

## Contrato revisado

El README describe un servicio Express con datos EN transformados desde servidores del juego y HellaAssets. El listado devuelve un array de documentos y el detalle por clave devuelve un documento o un objeto vacío. Los documentos contienen `canon`, `keys`, `meta` y `value`. Confirmamos la envoltura, profesión, rareza, posición y estructura de fases en el ejemplo público de Hellagur. La respuesta documentada de la búsqueda Musha también contiene un array de documentos proyectados. [README y tabla completa de rutas](https://github.com/HellaOrg/HellaAPI) · [Router](https://github.com/HellaOrg/HellaAPI/blob/main/src/index.ts) · [Persistencia y proyección](https://github.com/HellaOrg/HellaAPI/blob/main/src/persistence.ts) · [Hellagur](https://awedtan.ca/api/operator/hellagur)

El router registra colecciones dinámicamente. Las rutas relevantes comprenden `/operator`, `/skill`, `/module`, `/item`, `/range`, `/skin` y `/archetype`. Los modos generales son listado, clave exacta, `match`, `search` y `searchV2`. Los parámetros `include` repetibles, `exclude`, `sort` y `limit` se procesan en la consulta. El adaptador usa dos operaciones:

| Operación | Datos utilizados |
|---|---|
| GET /api/operator con include repetido | Nombre, profesión, rareza, etiqueta, posición, arquetipo, afiliaciones e identificadores gráficos |
| GET /api/operator/{canon} | Detalle, fases, materiales, habilidades embebidas, skins, potenciales, talentos, módulos y alcance |

El parser traduce `TIER_n` a estrellas; conserva los puntos de nivel de `attributesKeyFrames`; resuelve materiales desde `evolveCost` y `allSkillLvlup`; lee habilidades desde `skills[].excel.levels`, módulos desde `modules[].info` y casillas desde `range.grids`. Los identificadores de materiales nuevos se muestran literalmente cuando falta su nombre. Las cadenas de habilidades pueden contener variables del juego. [Tipos upstream y esquemas Zod](https://github.com/HellaOrg/HellaAPI/blob/main/types/src/index.ts)

## Acceso y disponibilidad

El ejemplo público se abre sin credenciales. El router revisado instala `cors()` y no declara autenticación o limitador de peticiones. El README carece de cuota publicada o SLA. El proxy de producción podría fijar límites o cabeceras adicionales. No se midieron cabeceras CORS de la instancia pública desde esta terminal. El proyecto mantiene flujos de actualización y copias de la base. Su disponibilidad efectiva se comprueba con `npm run test:live`. [Actualización](https://github.com/HellaOrg/HellaAssets/blob/main/.github/workflows/update.yml) · [Backups](https://github.com/HellaOrg/HellaAssets/blob/main/.github/workflows/backup-db.yml)

La TTL es de una hora, el timeout de cuatro segundos y la caché admite 512 claves. Las peticiones concurrentes para una clave comparten promesa. Un fallo abre una pausa de 60 segundos. Durante esa pausa se presenta la última respuesta válida o el respaldo empaquetado. Cada navegación después de la pausa vuelve a permitir consultas. Reiniciar el proceso vacía la caché dinámica.

## Gráficos

HellaAPI describe `skins[].skinId`, `avatarId`, `portraitId`, `illustId` y la metadata de presentación. HellaAssets genera `operator/avatars` y `operator/arts`. La UI toma el atuendo base por el ID de skin del operador, usa `avatarId` para tarjetas y miniaturas, y `portraitId` para ilustraciones de ficha, portada y galerías. Codifica cada nombre de archivo como un segmento URL, incluido el símbolo #. Se verificaron ambos archivos de Exusiai mediante el conector de GitHub. [Avatar verificado](https://github.com/HellaOrg/HellaAssets/blob/main/operator/avatars/char_103_angel.png) · [Ilustración verificada](https://github.com/HellaOrg/HellaAssets/blob/main/operator/arts/char_103_angel_1.png) · [Proceso de extracción](https://github.com/HellaOrg/HellaAssets/blob/main/.github/workflows/update-workflow.yml)

El navegador solicita los PNG directamente al origen. El proyecto distribuye referencias, estilos y el icono de Terra Index. Si una descarga falla, la tarjeta conserva nombre, clase y emblema. Los créditos corresponden a Hypergryph y Yostar. La publicación en GitHub no concede por sí sola una licencia de redistribución. [Condiciones de Arknights](https://www.arknights.global/terms_of_service)

## Copia local y límites

La copia normalizada contiene 401 operadores reales de las tablas EN de ArknightsGameData_YoStar. Se consultaron el 7 de diciembre de 2026. Es una edición de respaldo independiente del índice servido actualmente por HellaAPI. Conserva hechos estructurados, referencias de vestuario, materiales y nombres de habilidades. El texto biográfico resumido del perfil depende de la respuesta en vivo. [Directorio de tablas EN](https://github.com/Kengxxiao/ArknightsGameData_YoStar/tree/main/en_US/gamedata/excel)

| Tabla | SHA del blob leído |
|---|---|
| character_table | 5d20e09f1f8d630528b8c25bf0c09f811fdbf2da |
| skill_table | 11a76a9f2adf5859609e4f423229ff007af30e17 |
| skin_table | 0317e4b9816b64a76084592891c8bf9c63b6fab6 |
| uniequip_table | 07c28844440048b5f6823f98db6ed927dba08a5f |
| item_table | 55c9694a52707d74a0fd2641940d999c7f0f2cd8 |
| range_table | c1e28a9f2c7350bb5f5de13ba27950dca49f0de7 |

**Daño físico, de artes o verdadero.** El contrato revisado no define una clasificación única y fiable por operador. Una habilidad puede cambiar el daño. Se muestran posición, habilidades y etiquetas. Una extensión viable es indexar el tipo por habilidad con una segunda fuente trazable.

**Progresión.** Se muestran los valores publicados por fase y nivel de referencia, los materiales por promoción y nivel de habilidad y el costo de despliegue. Las comparaciones se anclan a E0 nivel 1. No se inventan valores intermedios, totales de LMD ni estadísticas de confianza.

**Idioma y cobertura.** La interfaz traduce clases y navegación. Los nombres de arquetipos, etiquetas, habilidades, módulos y atuendos conservan el idioma fuente. Algunos operadores publican descripciones o colecciones vacías. Las fichas indican la ausencia de datos.
