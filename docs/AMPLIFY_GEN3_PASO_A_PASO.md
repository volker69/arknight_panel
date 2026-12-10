# Cómo corregir el 404 de Terra Index en AWS Amplify Gen 3

El 9 de diciembre de 2026, Amplify publicó la aplicación `arknightexample` y le asignó una dirección. Al abrirla, la portada devolvía **HTTP 404**, el código que indica que el sitio recibió la petición pero no encontró una página para esa dirección. Corregimos cómo se empaquetaba el servidor y volvimos a publicar en **preview**, el entorno de pruebas. La portada pasó a devolver **HTTP 200**, que indica éxito, en el mismo enlace. [Abrir la portada de Terra Index](https://preview-adkr--arknightexample.amplify.app/)

Esta guía reproduce la corrección en la **aplicación existente**, desde una terminal. Si tu copia del proyecto ya contiene los cambios del paso 2, puedes leer ese paso para entenderlos y continuar directamente con el paso 3 para probarlos.

## Qué ocurrió la primera vez

Cuando escribes `/catalogo` en el navegador, Terra Index recibe la petición, consulta los datos de los operadores y genera el HTML que ves en pantalla. Ese trabajo lo hace un programa escrito en JavaScript que se ejecuta con **Node.js**. En tu computador, el contenedor Docker arrancaba ese programa, por eso la página local funcionaba.

En AWS, el primer despliegue siguió las instrucciones de `amplify.jsonc`. Ejecutó `npm ci` para instalar las dependencias, luego `npm run build` para preparar los archivos y publicó la carpeta `dist`. El registro terminó con el mensaje `Producción lista en dist`. Ese mensaje lo imprime nuestro propio script cuando termina de copiar archivos. **El script nunca arranca el servidor.**

Así se explica que Amplify marcara el despliegue como exitoso y el navegador mostrara un 404. La carpeta publicada contenía el código del servidor, pero carecía de una portada `index.html` y de las instrucciones para que AWS ejecutara Node.js al recibir una visita. El dominio ya dirigía el tráfico a Amplify. El `Dockerfile` que funcionaba en local tampoco intervenía en esta publicación.

Para corregirlo usamos el **adaptador de Node.js de Amplify**. Un adaptador es una herramienta que prepara el proyecto en el formato que espera el alojamiento. Este crea la carpeta `.amplify` con el servidor, sus archivos y un **manifiesto** que indica a AWS qué programa debe atender las visitas.

## 1. Abre el proyecto y verifica el acceso a AWS

Los comandos de esta guía se ejecutan en una terminal de Linux, en la carpeta que contiene `package.json` y `amplify.jsonc`. En el equipo donde se hizo la corrección, la ruta es la siguiente. Si guardaste el proyecto en otro lugar, cambia la ruta del primer comando.

```bash
cd /home/volker/Chat-gpt-proyects/ArknightExample
ls package.json amplify.jsonc src/server.js
node --version
npm --version
aws --version
aws configure list-profiles
```

Deberías ver los tres archivos, las versiones de las herramientas y tus perfiles de AWS. Para reproducir el entorno del proyecto, usa **Node.js 24** y una versión de AWS CLI que reconozca `amplifygen3`. Un **perfil** es el nombre que usa la terminal para elegir con qué credenciales entrar a AWS.

En este proyecto usamos el perfil `demo-01` y la región Ohio (`us-east-2`). Ejecuta estas líneas en la misma terminal. Si tu perfil tiene otro nombre, cambia la primera línea. El comando de consulta también verifica que tienes acceso a la aplicación.

```bash
export AWS_PROFILE=demo-01
export AWS_REGION=us-east-2
aws amplifygen3 app list
```

Busca `arknightexample` en el resultado. Si tu sesión del perfil caducó y lo configuraste con AWS Login, ejecuta `aws login --profile "$AWS_PROFILE"`, completa el acceso en el navegador y repite la consulta. Si la lista está vacía, revisa el perfil, la cuenta y la región antes de continuar.

## 2. Reproduce los cambios en los archivos

**a. Instala el adaptador.** Desde la carpeta del proyecto, ejecuta el siguiente comando si todavía falta el adaptador. Se fija la versión que funcionó en este despliegue.

```bash
npm install --save-dev --save-exact @aws-amplifygen3/adapter-nodejs@1.0.0
```

Este comando actualiza `package.json` y `package-lock.json`. Conserva ambos archivos. AWS usa el segundo para instalar las mismas versiones durante la publicación.

**b. Prepara el arranque del servidor.** Abre `src/server.js`. Al final de la versión original encontrarás un bloque que comprueba `process.argv[1]` y luego llama a `app.listen(...)`. Sustituye **solo ese bloque final** por el siguiente. Conserva la función `createApp` y las importaciones que ya tiene el archivo, incluida `pathToFileURL`.

```js
export function startServer() {
  const app = createApp();
  app.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "0.0.0.0",
    () => console.log("Terra Index · puerto", app.address().port)
  );
  process.on("SIGTERM", () => app.close());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  startServer();
```

La función `startServer()` permite que otro archivo arranque Terra Index. `HOST` y `PORT` son valores que el alojamiento entrega al programa para indicarle dónde escuchar. La última condición conserva el arranque habitual al ejecutar `node src/server.js` en tu equipo.

**c. Crea el punto de entrada de Amplify.** Guarda el siguiente contenido en un archivo nuevo llamado `src/amplify.js`. Cuando AWS cargue este archivo, la llamada a `startServer()` pondrá al servidor a escuchar peticiones.

```js
import { startServer } from "./server.js";

startServer();
```

**d. Indica a Amplify qué debe construir y publicar.** En `amplify.jsonc`, cambia el valor de `deploy.build` y el de `deploy.output_directory`. El archivo completo de esta aplicación quedó así.

```json
{
  "name": "arknightexample",
  "env": {
    "production": {},
    "preview": {}
  },
  "deploy": {
    "install": "npm ci",
    "build": "npx adapter-nodejs build --entrypoint src/amplify.js",
    "output_directory": ".amplify"
  },
  "backend": {}
}
```

El adaptador ejecuta el script de preparación del proyecto y luego empaqueta el servidor. Por eso aún puedes ver `Producción lista en dist` durante una compilación correcta. La diferencia es el paso posterior que genera `.amplify`. Para comprobar a mano que editaste el archivo adecuado, busca en él tanto `src/amplify.js` como `.amplify`.

**e. Excluye la carpeta generada de Git.** Añade esta línea al archivo `.gitignore` si todavía falta. Amplify regenerará la carpeta durante cada compilación.

```gitignore
/.amplify/
```

## 3. Comprueba el paquete en tu equipo

Ejecuta cada comando por separado. Si uno falla, lee el mensaje de error antes de continuar con el siguiente.

```bash
npm ci
npm test
npx adapter-nodejs build --entrypoint src/amplify.js
ls .amplify/compute/default/app/src/amplify.js
cat .amplify/deployment-manifest.json
```

En la corrección pasaron **12 pruebas**. El adaptador imprimió `Packaged standalone-server` y el comando `ls` encontró el punto de entrada empaquetado. En el manifiesto, busca una ruta con destino `"kind": "compute"` y un entorno de ejecución `NodeJs-24.x`. Eso indica que las peticiones llegarán a un programa Node.js. Hasta aquí solo has preparado archivos en tu computador.

## 4. Publica en el entorno de pruebas

Desde la misma carpeta y con el mismo perfil de AWS, ejecuta lo siguiente. El segundo comando publica una versión que podrán ver las personas que abran el enlace de **preview**. La CLI toma los archivos de tu carpeta de trabajo, incluidos los cambios guardados que aún no has confirmado en Git.

```bash
git status --short
aws amplifygen3 deploy -e preview
```

Espera a que aparezca `Deployment succeeded!`. La línea `Visit:` muestra el sitio para tus visitantes. La línea `Monitor:` abre los detalles del despliegue en la consola de AWS. Si cierras la terminal o pierdes el enlace, puedes recuperarlo con estas consultas.

```bash
aws amplifygen3 env list
aws amplifygen3 deployment list
```

Copia la URL de la fila **preview**. En nuestro caso, la versión que resolvió el 404 fue `d6627z2p2f`. Cada publicación posterior tendrá su propio identificador. Puedes consultar la ejecución original en el [historial del despliegue corregido](https://us-east-2.console.aws.amazon.com/amplifygen3/apps/arknightexample/deployments/preview/d6627z2p2f).

## 5. Abre el dominio y comprueba lo que ve un visitante

Abre la portada, entra al catálogo y selecciona un operador. Así verificas tanto el arranque del servidor como su capacidad para generar páginas distintas. Estos fueron los resultados del despliegue corregido.

| Dirección | Qué deberías ver |
|---|---|
| [Portada](https://preview-adkr--arknightexample.amplify.app/) | La página «Archivo de operadores» con los estilos cargados. |
| [Catálogo](https://preview-adkr--arknightexample.amplify.app/catalogo) | El catálogo con los operadores y sus filtros. |
| [Ficha de Hellagur](https://preview-adkr--arknightexample.amplify.app/operadores/char_188_helage) | Una ficha individual generada por el servidor. |
| [Estado del servidor](https://preview-adkr--arknightexample.amplify.app/healthz) | El texto `{"status":"ok"}`. |

También puedes verificarlo desde la terminal. Si publicaste en otra aplicación, cambia el valor de `SITIO` por la URL que imprimió tu despliegue, sin barra al final.

```bash
SITIO='https://preview-adkr--arknightexample.amplify.app'
curl -sS -o /dev/null -w 'Portada HTTP %{http_code}\n' "$SITIO/"
curl -sS -o /dev/null -w 'Catálogo HTTP %{http_code}\n' "$SITIO/catalogo"
curl -sS -o /dev/null -w 'Estilos HTTP %{http_code}\n' "$SITIO/style.css"
curl -sS -w '\nEstado HTTP %{http_code}\n' "$SITIO/healthz"
```

Las cuatro peticiones deben devolver **200**. La última además debe mostrar el mensaje de salud. Esa combinación reproduce la comprobación que distinguió el despliegue funcional del que daba 404.

## Si aparece un error

| Lo que ves | Qué revisar |
|---|---|
| La terminal indica que `amplifygen3` es un comando desconocido. | Comprueba la instalación de AWS CLI y actualízala a una versión que incluya ese comando. Después repite la consulta del paso 1. |
| AWS informa que el despliegue terminó, pero la portada devuelve 404. | Comprueba la URL de `preview` y el despliegue marcado como activo con los dos comandos del paso 4. Revisa en el registro de compilación que el adaptador generó `.amplify`. |
| La compilación falla porque falta el adaptador o el punto de entrada. | Revisa que el adaptador figure en las dependencias de desarrollo, que `package-lock.json` esté actualizado y que exista `src/amplify.js`. Repite el paso 3. |
| La portada o `/healthz` devuelve un error 500. | Lee los mensajes de ejecución para averiguar qué ocurrió al arrancar o al atender la petición. |

Para leer los registros, copia el identificador de la publicación que estás investigando y úsalo en la primera línea. Aquí se muestra el de la corrección como ejemplo. El primer comando de AWS muestra cómo se construyó esa versión. El segundo muestra lo que escribió el servidor mientras funcionaba en `preview` durante la última hora.

```bash
DESPLIEGUE=d6627z2p2f
aws amplifygen3 logs get --log-type build -d "$DESPLIEGUE" -e preview
aws amplifygen3 logs get --log-type runtime --since 1h -e preview
```
