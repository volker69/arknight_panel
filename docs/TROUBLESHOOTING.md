# Diagnóstico

| Síntoma | Comprobación | Acción |
|---|---|---|
| El pie dice Copia local EN | Desde el host comprueba DNS con `getent hosts awedtan.ca` y HTTP con `curl -fsS 'https://awedtan.ca/api/operator/hellagur?include=data.name'` | Revisa salida HTTPS y HELLA_API_URL. Repite después de 60 s. Ejecuta test:live para validar la forma de respuesta |
| Facción, bio o módulo vacío | Revisa `value.data`, `value.modules` y el indicador de fuente de esa página | La ficha muestra sólo lo disponible. La copia incluye menos texto |
| Emblemas sin retrato | Abre el recurso de HellaAssets en la pestaña Network del navegador | Comprueba bloqueo de dominios, código 404 y que el símbolo # esté codificado como %23. La API y los gráficos tienen disponibilidades distintas |
| Los favoritos desaparecen | Revisa el dominio, protocolo y el permiso de almacenamiento | Usa el mismo origen y un perfil persistente. Los datos se guardan en la clave terra-index.favoritos.v1 |
| SSH expira | Revisa la IPv4 asociada, la ruta al Internet Gateway y la IP /32 del Security Group | Actualiza la IP permitida si cambió tu conexión |
| Permission denied (publickey) | Revisa usuario de la AMI y par de claves | Para Ubuntu de Canonical usa ubuntu y el PEM asociado a la instancia |
| Nginx devuelve 502 | `curl -i http://127.0.0.1:3000/healthz`, `systemctl status terra-index`, logs | Iguala puerto de proxy y servicio, revisa estado de arranque |
| Certbot falla | Comprueba registros A y AAAA, puerto 80 desde fuera, server_name y `sudo nginx -t` | Corrige DNS o reglas y repite el desafío |
| Puerto en uso | `sudo ss -ltnp` | Configura otro puerto local en /etc/terra-index.env y en Nginx antes de reiniciar el servicio |
| Build falla por plataforma | Verifica `uname -m`, la arquitectura de la AMI y la versión de Node | En t4g usa Ubuntu arm64 y revisa el log de cloud-init |
| Respuesta lenta | Consulta fuente, tamaño de PNG, créditos de CPU, memoria y disco | El primer fallo externo puede consumir el timeout de cuatro segundos. Compara una segunda navegación y revisa los orígenes por separado |
