# Terra Index

Enciclopedia independiente de operadores de Arknights con interfaz en español y datos del juego EN. Busca por nombre, combina seis filtros, compara hasta cuatro operadores y conserva tus favoritos en este navegador.

## Ejecutar

Se requiere Node.js 24 LTS. La aplicación usa módulos estándar de Node y del navegador. Desde la raíz del proyecto:

```bash
cp -n .env.example .env
npm start
```

Abre **http://localhost:3000**. Para recarga del servidor durante el desarrollo usa `npm run dev`. Para ejecutar exactamente el árbol de producción usa `npm run build` y `node dist/src/server.js`. El segundo comando toma la configuración del entorno del proceso.

## Lanzar en EC2

En [ec2-user-data.sh](scripts/ec2-user-data.sh) configura `REPO_URL` cuando publiques el repositorio. Carga el script en **Advanced details → User data** al lanzar una instancia Ubuntu Server 24.04 LTS. El primer arranque instala Git, Nginx y Node.js 24, clona el proyecto y lo inicia con systemd. Abre `http://IP_PUBLICA/` cuando finalice cloud-init. [Guía de EC2](docs/AWS_EC2_DEPLOYMENT.md)

## Datos e imágenes

El servidor consulta HellaAPI, valida las respuestas y comparte una caché temporal. Ante una interrupción usa la última respuesta válida o la copia EN incluida, con la procedencia visible. El navegador obtiene los avatares e ilustraciones directamente de HellaAssets según los identificadores de cada skin. El repositorio de la aplicación contiene referencias a los gráficos del juego. [HellaAPI](https://github.com/HellaOrg/HellaAPI) · [HellaAssets](https://github.com/HellaOrg/HellaAssets)

## Rutas

| Ruta | Función |
|---|---|
| `/` | Destacados, buscador y clases |
| `/catalogo` | Filtros combinables, orden, paginación y vistas |
| `/operadores/char_103_angel` | Ficha de Exusiai con cinco secciones |
| `/comparador` | Comparación en E0, nivel 1 |
| `/favoritos` | Colección del dispositivo |
| `/healthz` | Salud local del proceso |

## Proyecto

```text
src/       servidor HTTP, cliente HellaAPI, tipos, páginas y componentes
public/    estilos, interacción, icono y robots.txt
data/      copia EN normalizada, referencias gráficas y materiales
tests/     pruebas de contrato, integración y navegador
scripts/   build, verificación en vivo, instalación y despliegue
deploy/    servidor virtual de Nginx
docs/      decisiones técnicas y operación
```

- [Arquitectura](docs/ARCHITECTURE.md)
- [Integración y procedencia](docs/API_INTEGRATION.md)
- [Sistema de diseño](docs/DESIGN_SYSTEM.md)
- [Despliegue en Ubuntu sobre EC2 y presupuesto](docs/AWS_EC2_DEPLOYMENT.md)
- [Pruebas y resultados](docs/TESTING.md)
- [Resolución de problemas](docs/TROUBLESHOOTING.md)
