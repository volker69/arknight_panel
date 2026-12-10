# Cómo publicar Terra Index con AWS Amplify Hosting

> **Para repetir el despliegue actual de Terra Index**, sigue la [guía de Amplify Gen 3 y la corrección del error 404](AMPLIFY_GEN3_PASO_A_PASO.md). El procedimiento de esta página corresponde a Amplify Hosting conectado a GitHub mediante `amplify.yml`.

Al terminar tendrás una dirección que podrás abrir desde tu teléfono o compartir con otra persona, incluso con tu computador apagado. Amplify tomará el proyecto desde GitHub y ejecutará el pequeño servidor que prepara el catálogo y las fichas de Arknights.

## 1. Ubica el proyecto

Abre el repositorio **volker69/arknight_panel** en GitHub y elige la rama **main**. Una rama es la versión del proyecto que vas a publicar. Debes ver `package.json` junto a las carpetas `src`, `public` y `data`. También necesitarás acceso a una cuenta AWS con permiso para crear una aplicación en Amplify. El alojamiento puede generar cargos mientras lo uses. [Repositorio del proyecto](https://github.com/volker69/arknight_panel) · [Precios de Amplify](https://aws.amazon.com/amplify/pricing/)

Puedes hacer toda la preparación desde el navegador. En los dos pasos siguientes, crea cada archivo desde la pantalla principal del repositorio con **Add file → Create new file**. Escribe el nombre exacto, pega el contenido y pulsa **Commit changes** para guardarlo. Si GitHub te pide crear una rama nueva, incorpora esos cambios en **main** antes de continuar al paso 4.

## 2. Indica qué programa debe abrir AWS

Crea **deploy-manifest.json** al lado de `package.json`. Este archivo indica que, cuando alguien visite el sitio, Amplify debe pasar la petición al servidor de Terra Index.

```json
{
  "version": 1,
  "framework": { "name": "node", "version": "24.0.0" },
  "routes": [
    { "path": "/*", "target": { "kind": "Compute", "src": "default" } }
  ],
  "computeResources": [
    { "name": "default", "runtime": "nodejs24.x", "entrypoint": "server.js" }
  ]
}
```

## 3. Indica qué archivos debe llevarse Amplify

Vuelve a la pantalla principal del repositorio y crea **amplify.yml** junto al archivo anterior. Copia el bloque completo, incluidos los espacios al principio de las líneas.

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - nvm use 24
    build:
      commands:
        - npm run build
        - mkdir -p .amplify-hosting/compute/default .amplify-hosting/static
        - cp -R dist/. .amplify-hosting/compute/default/
        - cp public/icon.svg .amplify-hosting/static/
        - cp deploy-manifest.json .amplify-hosting/
        - echo 'import { createApp } from "./src/server.js"; createApp().listen(3000);' > .amplify-hosting/compute/default/server.js
  artifacts:
    baseDirectory: .amplify-hosting
    files:
      - '**/*'
```

Amplify ejecutará estas instrucciones por ti. Primero prepara una copia de la aplicación con `npm run build`. Después reúne las páginas, los estilos y los datos del catálogo. La última orden de preparación crea el archivo que enciende el servidor en el puerto 3000 que espera AWS. Puedes dejar apagado el servidor de tu computador. [Cómo recibe Amplify una aplicación con servidor](https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-deployment-specification.html)

Antes de seguir, vuelve a **main** en GitHub. Comprueba que puedes abrir **amplify.yml** y **deploy-manifest.json** en la misma carpeta que **package.json**. Si guardaste alguno dentro de `docs`, muévelo a la carpeta principal.

## 4. Conecta GitHub y publica

1. Entra a la consola de AWS. En el selector de región de la parte superior, elige una región permitida para tu cuenta. Busca **AWS Amplify** y abre el servicio. [Consola de Amplify](https://console.aws.amazon.com/amplify/)
2. Pulsa **Create new app** (crear aplicación). Selecciona **GitHub** como origen y pulsa **Next** (siguiente).
3. Si se abre GitHub, inicia sesión y autoriza a AWS Amplify a leer **arknight_panel**. Puedes elegir **Only select repositories** y marcar solo ese repositorio.
4. De vuelta en AWS, elige **volker69/arknight_panel** y la rama **main**. Continúa con **Next**.
5. En los ajustes de la aplicación, dale un nombre reconocible, por ejemplo **terra-index**. Revisa que las instrucciones de preparación coincidan con el paso 3 y que la carpeta de salida sea **.amplify-hosting**. Este proyecto ya trae la dirección de la que obtiene los datos del juego.
6. Si aparece la opción **Enable SSR app logs**, actívala para poder consultar los mensajes del servidor. Si AWS solicita un **service role**, elige la opción para crear uno o selecciona el que te haya asignado tu administrador. Es el permiso que usa Amplify para trabajar en tu cuenta.
7. Pulsa **Next**, revisa el repositorio y la rama, y elige **Save and deploy** (guardar y publicar). Abre el progreso de **main** y espera hasta que indique **Deployed**. Allí encontrarás el enlace público, normalmente terminado en `amplifyapp.com`. [Ejemplo oficial de publicación con servidor](https://docs.aws.amazon.com/amplify/hosting/userguide/deploy-express-server.html)

## 5. Comprueba que un visitante puede usarlo

| Qué hacer | Qué deberías ver |
| --- | --- |
| Abre el enlace público de **main**. | La portada de Terra Index en español, con sus estilos. |
| Entra al catálogo y busca **Exusiai**. | El catálogo muestra la operadora y puedes abrir su ficha. |
| Recarga la página con la ficha abierta. | La ficha vuelve a abrir en la misma dirección. |
| Abre el enlace público y añade `/healthz` al final del dominio. | Aparece `{"status":"ok"}`. Es la confirmación de que el servidor responde. |

## Si algo falla

| Lo que ves | Qué revisar |
| --- | --- |
| GitHub está conectado, pero falta el repositorio. | Abre la configuración de la aplicación AWS Amplify en GitHub, concede acceso a **arknight_panel** y actualiza la lista en AWS. |
| La publicación dice **Failed**. | Abre la ejecución de **main**, despliega **Build** y busca la primera orden que falló. Si menciona `deploy-manifest.json`, revisa en GitHub el nombre y la ubicación del archivo del paso 2. |
| AWS busca `index.html` o todas las páginas dan 404. | Comprueba que la carpeta de salida sea **.amplify-hosting**, que el archivo del paso 2 esté en **main** y que la aplicación esté configurada para ejecutar un servidor (en AWS se llama **WEB_COMPUTE**). |
| La portada abre, pero aparece un aviso de datos de respaldo. | Prueba `/healthz`. Si responde correctamente, el servidor está activo. Terra Index usa el catálogo incluido cuando el servicio externo de datos tarda en responder. |

## Actualizar o retirar el sitio

**Para actualizarlo**, guarda el cambio en la rama **main** de GitHub. Con la publicación automática activa, Amplify prepara una nueva versión. Sigue su progreso desde **main** y vuelve a abrir el mismo enlace cuando indique **Deployed**.

**Para terminar una práctica**, abre la aplicación **terra-index** en la misma región de AWS. En **App settings → General settings**, busca **Delete app**, comprueba el nombre y confirma solo si quieres retirar ese sitio. La dirección pública dejará de funcionar. El código seguirá disponible en GitHub.
