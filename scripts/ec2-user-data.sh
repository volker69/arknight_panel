#!/bin/sh
set -eu

# Edita esta línea antes de lanzar la instancia. Usa un repositorio público.
REPO_URL='https://github.com/volker69/arknight_panel'
# Vacío usa la rama predeterminada. También admite una rama o etiqueta.
REPO_REF=''

case "$REPO_URL" in
  https://*) ;;
  *) echo 'Configura REPO_URL con la URL HTTPS del proyecto antes del lanzamiento.' >&2; exit 1 ;;
esac
[ "$(id -u)" = 0 ] || { echo 'User Data debe ejecutarse como root.' >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive GIT_TERMINAL_PROMPT=0
base=/opt/terra-index
service=terra-index
apt_install() { apt-get -o Acquire::Retries=3 install -y --no-install-recommends "$@"; }

apt-get -o Acquire::Retries=3 update
apt_install ca-certificates curl git nginx
install -d -m 0755 /etc/apt/keyrings
curl -fsSL --retry 3 https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key -o /etc/apt/keyrings/terra-nodesource.asc
chmod 0644 /etc/apt/keyrings/terra-nodesource.asc
echo 'deb [signed-by=/etc/apt/keyrings/terra-nodesource.asc] https://deb.nodesource.com/node_24.x nodistro main' > /etc/apt/sources.list.d/terra-node.list
apt-get -o Acquire::Retries=3 update
apt_install nodejs
/usr/bin/node -e 'process.exit(process.versions.node.split(".")[0] === "24" ? 0 : 1)'

id "$service" >/dev/null 2>&1 || useradd --system --user-group --no-create-home --home-dir /nonexistent --shell /usr/sbin/nologin "$service"
install -d -m 0755 "$base/releases"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
chown "$service" "$work"
set -- --depth 1
if [ -n "$REPO_REF" ]; then set -- "$@" --branch "$REPO_REF"; fi
runuser -u "$service" -- git clone "$@" -- "$REPO_URL" "$work/project"
cd "$work/project"
commit=$(runuser -u "$service" -- git rev-parse HEAD)
runuser -u "$service" -- /usr/bin/node tests/core.test.js
runuser -u "$service" -- /usr/bin/node scripts/build.js
if [ ! -d "$base/releases/$commit" ]; then
  stage=$(mktemp -d "$base/releases/.stage-XXXXXX")
  cp -R dist/. "$stage/"
  chmod -R a+rX "$stage"
  mv -T "$stage" "$base/releases/$commit"
fi
# Conserva la configuración local y cualquier certificado en ejecuciones posteriores.
if [ ! -f /etc/terra-index.env ]; then
  printf '%s\n' HOST=127.0.0.1 PORT=3000 NODE_ENV=production HELLA_API_URL=https://awedtan.ca/api/ > /etc/terra-index.env
fi
cat >/etc/systemd/system/terra-index.service <<'UNIT'
[Unit]
Description=Terra Index
After=network.target

[Service]
User=terra-index
Group=terra-index
EnvironmentFile=/etc/terra-index.env
WorkingDirectory=/opt/terra-index/current
ExecStart=/usr/bin/node /opt/terra-index/current/src/server.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes

[Install]
WantedBy=multi-user.target
UNIT
if [ ! -f /etc/nginx/sites-available/terra-index ]; then
  install -m 0644 deploy/nginx.conf /etc/nginx/sites-available/terra-index
fi
ln -sfn /etc/nginx/sites-available/terra-index /etc/nginx/sites-enabled/terra-index
if [ "$(readlink /etc/nginx/sites-enabled/default || true)" = /etc/nginx/sites-available/default ]; then
  rm /etc/nginx/sites-enabled/default
fi
nginx -t
previous=$(readlink "$base/current" || true)
activate() { ln -sfn "$1" "$base/.current-next"; mv -Tf "$base/.current-next" "$base/current"; }
activate "$base/releases/$commit"
systemctl daemon-reload
systemctl enable terra-index nginx
if ! (systemctl restart terra-index && systemctl reload-or-restart nginx &&
  curl -fsS --retry 8 --retry-connrefused --retry-delay 1 --max-time 5 http://127.0.0.1/healthz | grep -Fq '"status":"ok"'); then
  if [ -n "$previous" ]; then activate "$previous"; systemctl restart terra-index; fi
  echo 'Falló la activación. Revisa journalctl -u terra-index y los logs de Nginx.' >&2
  exit 1
fi
echo "Terra Index disponible por HTTP. Versión: $commit"
