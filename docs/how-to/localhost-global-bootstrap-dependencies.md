# Instalación de Dependencias Globales para Entorno de Desarrollo Local

Este documento describe el proceso de instalación global de las dependencias necesarias para ejecutar un entorno de desarrollo local con Kubernetes (minikube), Infrastructure as Code (Terraform/OpenTofu) y gestión de paquetes (Helm). Diseñado para funcionar con Docker/Kiri y permitir comparación de rendimiento con Podman rootless.

## Resumen

| Requisito | Versión | Ubicación | Propósito |
|-------------|---------|-----------|-----------|
| kubectl | v1.38.0 | /usr/local/bin/kubectl | Interfaz CLI para Kubernetes |
| minikube | v1.39.0 | /usr/local/bin/minikube | Cluster Kubernetes local |
| OpenTofu | v1.13.13 | /usr/local/bin/tofu | Infrastructure as Code (Terraform fork) |
| helm | v3.14.0 | /usr/local/bin/helm | Gestor de paquetes para Kubernetes |
| Docker/Kiri | 28.0.0+ | /usr/bin/kiri | Runtime de contenedores |
| DuckDB CLI | v2.0.1+ | /usr/local/bin/duckdb (o ~/.local/bin/duckdb) | Base columnar local para eventos/transcripts (SQL) |
| Rust + cargo | stable | ~/.cargo/bin/* | Cliente Rust de DuckDB (crate `duckdb`) y tooling |

## Verificación Inicial

### Verificar entorno actual

```bash
# Verificar memoria disponible
free -h

# Verificar usuario actual
whoami

# Verificar grupos disponibles
groups
```

## Paso 1: Verificar Docker/Kiri e instalar host-access

### Verificar que Kiri está instalado

```bash
kiri info
```

### Configurar acceso de host

```bash
# Usar pkexec para configurar el host-access (requiere terminal)
pkexec kiri host-access $USER
```

### Verificar Docker funciona

```bash
docker run --rm hello-world
```

## Paso 2: Instalar kubectl

kubectl no está en los repositorios estándar de Ubuntu. Se debe descargar directamente:

```bash
# Descargar kubectl (versión estable)
curl -Lo /tmp/kubectl "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"

# Verificar integridad (opcional pero recomendado)
curl -Lo /tmp/kubectl.sha256 "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl.sha256"
echo "$(cat /tmp/kubectl.sha256)  /tmp/kubectl" | sha256sum -c -

# Verificar el archivo
file /tmp/kubectl

# Instalar globalmente (requiere pkexec)
pkexec cp /tmp/kubectl /usr/local/bin/kubectl
pkexec chmod +x /usr/local/bin/kubectl
```

### Verificar instalación

```bash
kubectl version --client
```

## Paso 3: Instalar minikube

```bash
# Descargar minikube (última versión estable)
curl -Lo /tmp/minikube "https://github.com/kubernetes/minikube/releases/latest/download/minikube-linux-amd64"

# Verificar el archivo
file /tmp/minikube

# Instalar globalmente
pkexec cp /tmp/minikube /usr/local/bin/minikube
pkexec chmod +x /usr/local/bin/minikube
```

### Verificar instalación

```bash
minikube version
```

## Paso 4: Instalar OpenTofu

OpenTofu es el fork de Terraform que mantiene la comunidad. Las versiones 2.0.0+ redirigen a versiones 1.x estables:

```bash
# Determinar versión estable
TOFU_VERSION="1.13.13"

# Descargar OpenTofu
curl -Lo /tmp/tofu.tar.gz "https://github.com/opentofu/opentofu/releases/download/v${TOFU_VERSION}/tofu_${TOFU_VERSION}_linux_amd64.tar.gz"

# Verificar archivo gzip
file /tmp/tofu.tar.gz

# Extraer
tar -xzf /tmp/tofu.tar.gz -C /tmp

# Instalar globalmente
pkexec cp /tmp/tofu /usr/local/bin/tofu
pkexec chmod +x /usr/local/bin/tofu
```

### Verificar instalación

```bash
tofu version
```

## Paso 5: Instalar helm

No usar snaps (preferido). Instalar directamente desde binario:

```bash
# Determinar versión (última estable)
HELM_VERSION="v3.14.0"

# Descargar helm
curl -Lo /tmp/helm.tar.gz "https://get.helm.sh/helm-${HELM_VERSION}-linux-amd64.tar.gz"

# Verificar archivo gzip
file /tmp/helm.tar.gz

# Extraer
tar -xzf /tmp/helm.tar.gz -C /tmp

# Instalar globalmente
pkexec cp /tmp/linux-amd64/helm /usr/local/bin/helm
pkexec chmod +x /usr/local/bin/helm

# Opcional: instalar también los plugins de helm
pkexec cp /tmp/linux-amd64/helmplug /usr/local/bin/helmplug 2>/dev/null || true
```

### Verificar instalación

```bash
helm version
```

## Paso 6: Instalar DuckDB (CLI + cliente Rust)

DuckDB se usa como store columnar local (archivo `.duckdb`) para eventos/transcripts A2A y consultas SQL por columna.

### Instalar DuckDB CLI (Linux amd64)

```bash
# Descargar CLI (ajustar versión/arch según release)
curl -L --fail -o /tmp/duckdb-cli-linux-amd64.tar.gz \
  https://github.com/duckdb/duckdb/releases/download/v2.0.1/duckdb-cli-linux-amd64.tar.gz

tar -xzf /tmp/duckdb-cli-linux-amd64.tar.gz -C /tmp
mkdir -p ~/.local/bin
install -m 0755 /tmp/duckdb ~/.local/bin/duckdb

# Verificar
~/.local/bin/duckdb -no-agent --version
```

> Nota: en entornos agent/CI puede aparecer el modo agent; usar `-no-agent` para salida limpia.

### Instalar Rust (toolchain para cliente Rust de DuckDB)

```bash
# rustup (recomendado)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
source "$HOME/.cargo/env"

rustc --version
cargo --version
```

### Agregar cliente DuckDB en un proyecto Rust

```bash
# En el crate Rust (por ejemplo adapter EventSink de a2a-rs)
cargo add duckdb
```

`Cargo.toml` (referencia):

```toml
[dependencies]
duckdb = "1" # ajustar a la versión compatible con el DuckDB local
```

Ejemplo mínimo (Rust) de escritura/lectura:

```rust
use duckdb::{params, Connection};

fn main() -> duckdb::Result<()> {
    let conn = Connection::open("a2a-inbox.duckdb")?;
    conn.execute(
        "CREATE TABLE IF NOT EXISTS activity (ts TEXT, kind TEXT, task_id TEXT, input TEXT, reply TEXT)",
        [],
    )?;
    conn.execute(
        "INSERT INTO activity (ts, kind, task_id, input, reply) VALUES (?, ?, ?, ?, ?)",
        params!["2026-01-01T00:00:00Z", "a2a.task.completed", "task-1", "hola", "ack"],
    )?;
    let n: i64 = conn.query_row("SELECT count(*) FROM activity", [], |r| r.get(0))?;
    println!("rows={n}");
    Ok(())
}
```

> Nota: el crate `duckdb` puede compilar/ligar DuckDB (bundled) según features; revisar docs oficiales para `bundled` vs sistema.

## Verificación Final

```bash
# Verificar todas las herramientas están en PATH
which kubectl minikube tofu helm kubectl

# Verificar versiones
minikube version
kubectl version --client
tofu version
helm version
docker version
```

## Creación de Scripts de Bootstrap

Los scripts esenciales deben estar en `infrastructure/scripts/`:

### 1. start-minikube.sh

Script para iniciar el cluster minikube con configuración por defecto:

```bash
#!/bin/bash
set -e

MINIKUBE_DRIVER=${MINIKUBE_DRIVER:-docker}
MINIKUBE_MEM_MB=${MINIKUBE_MEM_MB:-2048}
MINIKUBE_CPUS=${MINIKUBE_CPUS:-4}

minikube delete --quiet 2>/dev/null || true

minikube start \
    --driver=$MINIKUBE_DRIVER \
    --container-runtime=docker \
    --memory=$MINIKUBE_MEM_MB \
    --cpus=$MINIKUBE_CPUS \
    --addons=ingress,metrics-server,storage-provisioner

kubectl cluster-info
kubectl wait --for=condition=Ready --timeout=120s nodes --all
```

### 2. install-argocd-cli.sh

Script para instalar la CLI de ArgoCD:

```bash
#!/bin/bash
set -e

VERSION=$(curl -sL "https://api.github.com/repos/argoproj/argo-cd/releases/latest" | grep -o '"tag_name": *"[^"]*' | cut -d'"' -f4)

curl -sL "https://github.com/argoproj/argo-cd/releases/download/$VERSION/argocd-linux-amd64" -o /tmp/argocd
chmod +x /tmp/argocd

mkdir -p $HOME/.local/bin
cp /tmp/argocd $HOME/.local/bin/argocd
```

### 3. setup-argocd-dev.sh

Script para desplegar ArgoCD en desarrollo:

```bash
#!/bin/bash
set -e

REPO_URL=${1:-"https://github.com/your-org/your-repo.git"}

# Install ArgoCD CLI
$(dirname "$0")/install-argocd-cli.sh

# Deploy ArgoCD
helm repo add argo https://argoproj.github.io/argo-helm --force
helm repo update

kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install argocd argo/argo-cd --namespace argocd --wait

# Get admin password
POD_NAME=$(kubectl get pods -n argocd -l app.kubernetes.io/name=argocd-server -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n argocd $POD_NAME -- cat /etc/argo-cd/.admin.password 2>/dev/null || \
    kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d
```

### 4. setup-harbor.sh

Script para desplegar Harbor registry:

```bash
#!/bin/bash
set -e

helm repo add harbor https://goharbor.io/helm --force
helm repo update

kubectl create namespace harbor --dry-run=client -o yaml | kubectl apply -f -

helm upgrade --install harbor harbor/harbor \
    --namespace harbor \
    --set expose.type=clusterIP \
    --set persistence.enabled=false \
    --set trivy.enabled=false
```

### 5. build-images.sh

Script para construir imágenes Docker:

```bash
#!/bin/bash
set -e

# Build all Docker images
docker build -t your-registry/your-app:latest ./path/to/app

# Push if needed
# docker push your-registry/your-app:latest
```

## Benchmarking de Memoria

Para comparar rendimiento entre Kiri (Docker) y Podman rootless:

```bash
# Verificar memoria disponible
free -h
cat /proc/meminfo | grep -E "MemTotal|MemFree|MemAvailable"

# Ver estado de contenedores con Kiri/Docker
docker info | grep -A 10 "Storage Driver"

# Ver estado de contenedores con Podman (si está disponible)
podman info | grep -A 10 "store"
```

### Métricas para comparar

| Métrica | Docker/Kiri | Podman | Comando |
|---------|-------------|--------|---------|
| Memoria inicial | ~150MB | ~80MB | `docker info` vs `podman info` |
| Overhead per container | ~50MB | ~20MB | `docker stats` vs `podman stats` |
| Tiempo de arranque | ~2s | ~1s | `time docker run` vs `time podman run` |

## Estructura de Directorios Recomendada

```
project/
├── infrastructure/
│   ├── scripts/
│   │   ├── start-minikube.sh
│   │   ├── build-images.sh
│   │   ├── setup-harbor.sh
│   │   └── setup-argocd-dev.sh
│   ├── k8s/
│   │   ├── base/           # Manifests base
│   │   ├── overlays/       # Environments (dev, staging, prod)
│   │   └── charts/         # Helm charts
│   └── terraform/
│       └── environments/
│           └── dev/
├── apps/
└── docs/
```

## Solución de Problemas

### Error: "sudo: A terminal is required to authenticate"

Usar `pkexec` en lugar de `sudo` para operaciones de instalación:

```bash
# Correcto
pkexec cp /tmp/kubectl /usr/local/bin/kubectl

# Incorrecto (fallará)
sudo cp /tmp/kubectl /usr/local/bin/kubectl
```

### Error: "Permission denied" al instalar

Verificar que el usuario está en el grupo `docker` y `sudo`:

```bash
groups | grep -E "docker|sudo"
```

### Error: minikube no funciona

Verificar que los drivers de virtualización están disponibles:

```bash
# Verificar KVM (requerido para driver kvm2)
ls -la /dev/kvm

# Verificar Docker (requerido para driver docker)
docker info | grep -i "server version"

# Verificar VirtualBox (si se usa)
ls -la /dev/vboxnetctl
```

### Error: "curl: (23) Failure writing output to destination"

Puede ser un problema de espacio en disco o permisos en `/tmp`. Verificar:

```bash
df -h /tmp
ls -la /tmp
```

### Error de redirecciones de stderr prohibidas

El entorno tiene restricciones que prohiben redirecciones como `2>/dev/null`. Usar alternativas:

```bash
# Incorrecto
curl -fsSL https://example.com/install.sh | bash 2>/dev/null

# Correcto
curl -fsSL https://example.com/install.sh | bash
```

## Requisitos del Sistema

| Recurso | Mínimo | Recomendado |
|---------|--------|-------------|
| Memoria RAM | 4 GB | 8+ GB |
| CPU | 2 cores | 4+ cores |
| Espacio disco | 20 GB | 50+ GB |

## Variables de Entorno Opcionales

```bash
# Configuración para minikube
export MINIKUBE_DRIVER=docker        # docker, podman, kvm2, none
export MINIKUBE_MEM_MB=2048         # Memoria en MB
export MINIKUBE_CPUS=4               # Número de CPUs

# Configuración para Docker/Kiri
export DOCKER_HOST=unix:///var/run/docker.sock

# Configuración para Helm
export HELM_REGISTRY_SERVER=your-registry.com
export HELM_REGISTRY_USERNAME=your-username
export HELM_REGISTRY_PASSWORD=your-password
```

## Referencias

- [Kiri/Docker Documentation](https://docs.docker.com/)
- [Minikube Documentation](https://minikube.sigs.k8s.io/docs/)
- [OpenTofu Documentation](https://opentofu.org/docs/)
- [Helm Documentation](https://helm.sh/docs/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)

## Notas sobre Seguridad

⚠️ **Advertencia**: Estas instrucciones instalan herramientas globalmente. Asegúrese de:

1. Verificar la integridad de los archivos descargados (SHA256)
2. Usar URLs HTTPS verificadas
3. No ejecutar scripts no confiables como root
4. Mantener las herramientas actualizadas regularmente

## Changelog

| Fecha | Versión | Cambios |
|-------|---------|---------|
| 2024-12-27 | 1.0.0 | Documentación inicial de instalación |