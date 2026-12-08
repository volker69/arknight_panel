# Despliegue de Terra Index en una instancia EC2

Procedimiento de referencia para una instancia nueva con Ubuntu Server 24.04 LTS. Los pasos de creación de infraestructura corresponden al propietario de la cuenta. El proyecto entregado corre localmente; la validación de EC2, DNS y certificados requiere un entorno real.

## 1. Región y presupuesto

Elige una región habilitada para tu cuenta y proyecto. Para el ejemplo económico usamos Virginia del Norte, us-east-1, Linux On-Demand y 730 horas de uso continuo. Verifica las tarifas de tu región al crear la instancia.

| Componente | Supuesto | USD/mes |
|---|---|---:|
| t4g.micro | 730 h × 0,0084 USD/h | 6,13 |
| EBS gp3 | 12 GB × 0,08 USD/GB-mes | 0,96 |
| Una IPv4 pública | 730 h × 0,005 USD/h | 3,65 |
| **Total orientativo** | Sin descuentos ni impuestos | **10,74** |

El cálculo incluye una única dirección IPv4, que puede ser la Elastic IP de la instancia. Dominio, DNS de pago, snapshots, transferencia facturable, créditos de CPU adicionales e impuestos dependen del uso. Una instancia detenida sigue conservando el volumen y la IPv4 reservada sigue siendo facturable. [Familia T4g](https://aws.amazon.com/ec2/instance-types/t4/) · [Referencia de precio regional](https://www.doit.com/compute/compute/aws/us-east-1/t4g.micro) · [EBS](https://aws.amazon.com/ebs/pricing/) · [IPv4](https://aws.amazon.com/vpc/pricing/) · [Calculadora](https://calculator.aws/)

## 2. Crear la instancia

1. En EC2 selecciona **Launch instance** y escribe un nombre reconocible.
2. En **Application and OS Images** selecciona la AMI oficial de Canonical **Ubuntu Server 24.04 LTS**, arquitectura **64-bit (Arm)**. Elige **t4g.micro**, 2 vCPU y 1 GiB para un sitio de tráfico moderado. Mide CPU, RAM y latencia antes de ampliar capacidad. El script instala Node.js 24 para ARM64 o x86_64.
3. Selecciona un par de claves SSH propio o crea uno y guarda el PEM en un directorio privado.
4. Selecciona una subred pública con ruta 0.0.0.0/0 hacia Internet Gateway y acceso saliente HTTPS. Esto permite instalar paquetes y consultar HellaAPI. Habilita IPv4 pública para el acceso inicial.
5. En el **Security Group**, permite TCP 22 exclusivamente desde tu IP pública /32, TCP 80 y 443 desde Internet. Añade reglas IPv6 sólo si configuras IPv6. La aplicación escucha detrás de Nginx y el puerto 3000 sólo se publica en loopback.
6. Usa un volumen raíz gp3 de 12 GiB cifrado, con IOPS y throughput de base. Revisa la opción de borrar el volumen al terminar la instancia.
7. En detalles avanzados exige **IMDSv2**, con límite de saltos 1. La aplicación no necesita credenciales de instancia. En créditos de CPU, Standard limita el gasto por ráfagas a costa de throttling.
8. Antes de pulsar **Launch instance**, abre **Advanced details → User data**. Sube el archivo de texto preparado en el siguiente paso o pega su contenido completo desde la primera línea. Deja desmarcada la opción de contenido ya codificado en base64. [User Data en EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html)

## 3. Preparar el script y lanzar

Abre [scripts/ec2-user-data.sh](../scripts/ec2-user-data.sh) en tu equipo. Sustituye `PENDIENTE_URL_DEL_REPOSITORIO` en `REPO_URL` por la URL HTTPS de clonación cuando publiques el proyecto. Se asume un repositorio accesible en lectura anónima. Deja `REPO_REF` vacío para seguir su rama predeterminada o escribe una etiqueta para fijar una versión. Guarda el archivo, cárgalo en **User data** y pulsa **Launch instance**.

En el primer arranque cloud-init ejecuta el script como root. Instala Git, certificados, curl, Nginx y Node.js 24 mediante APT con el repositorio firmado de NodeSource. Clona y prueba el proyecto con el usuario de servicio, prepara la versión en `/opt/terra-index/releases/` y activa `terra-index.service`. Nginx publica HTTP en el puerto 80 y reenvía a Node en 127.0.0.1:3000. El último paso comprueba la salud a través del proxy. systemd inicia el servicio en los siguientes arranques. [Distribuciones NodeSource](https://github.com/nodesource/distributions)

## 4. Verificar y diagnosticar

Abre `http://IP_PUBLICA/` y `http://IP_PUBLICA/healthz`. Espera a que termine la instalación inicial. Para consultar su progreso usa la clave y la dirección reales:

```bash
chmod 400 ~/claves/terra.pem
ssh -i ~/claves/terra.pem ubuntu@TU_IP_PUBLICA
sudo cloud-init status --wait
sudo tail -n 60 /var/log/cloud-init-output.log
systemctl status terra-index nginx --no-pager
curl -fsS http://127.0.0.1/healthz
```

La respuesta esperada es `{"status":"ok"}`. Prueba también una búsqueda y una ficha. El indicador de fuente de la aplicación distingue la conexión a HellaAPI de su copia de respaldo. Si olvidaste el enlace, corrige una copia del script y ejecútala con sudo en la instancia existente.

## 5. Dominio y HTTPS opcionales

Para mantener una dirección estable, asocia una Elastic IP de la región y crea un registro A para el subdominio en tu proveedor DNS. Verifica que el registro resuelva a esa IP y que cualquier registro AAAA apunte al mismo servicio por IPv6. En `/etc/nginx/sites-available/terra-index` sustituye `server_name _;` por `server_name archivo.tudominio.cl;` usando tu nombre real. Con los puertos 80 y 443 accesibles, ejecuta:

```bash
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx --redirect -d archivo.tudominio.cl
sudo certbot renew --dry-run
```

## 6. Actualizar, revertir y mantener

Para desplegar de nuevo desde el mismo repositorio ejecuta el User Data que cloud-init guardó en la instancia:

```bash
sudo sh /var/lib/cloud/instance/scripts/part-001
```

Si necesitas cambiar la rama o etiqueta, ajusta una copia del script y ejecuta esa copia. Cada versión usa el SHA del commit como nombre de directorio. Una activación que falle en la comprobación de salud restaura el enlace anterior si existe. Para un rollback manual identifica el SHA anterior con `ls /opt/terra-index/releases` y ejecuta:

```bash
cd /opt/terra-index
sudo ln -sfn "/opt/terra-index/releases/SHA_ANTERIOR" .current-next
sudo mv -Tf .current-next current
sudo systemctl restart terra-index
curl -fsS http://127.0.0.1/healthz
```

La configuración local reside en `/etc/terra-index.env`. Si cambias el puerto, alinea `proxy_pass` en Nginx y reinicia ambos servicios. Revisa periódicamente `journalctl -u terra-index`, `journalctl --disk-usage`, `df -h`, los logs de Nginx y las actualizaciones de seguridad de Ubuntu y Node.js. journald gestiona la retención del servicio y logrotate los archivos de Nginx. Conserva una versión anterior para rollback. [Resolución de problemas](TROUBLESHOOTING.md)
