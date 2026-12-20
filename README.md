# Punto Firme Stock

Punto Firme Stock es una aplicación frontend para administrar el inventario de una ferretería. Permite registrar herramientas, materiales, pinturas, artículos de seguridad, productos eléctricos y suministros de plomería.

La aplicación incluye:

- Crear, editar y eliminar productos.
- Persistencia local mediante `localStorage`.
- Búsqueda y filtro por nombre, marca o categoría.
- Control de stock mínimo y stock objetivo.
- Sugerencias de reposición.
- Tema claro y oscuro.
- Asistente conectado opcionalmente a Ollama.
- Consulta opcional a Ollama local.

## Requisitos previos

### Node.js y npm

Se requiere Node.js 18 o superior. npm se instala junto con Node.js.

```bash
node --version
npm --version
```

Descarga Node.js desde https://nodejs.org/.

### Ollama

Ollama es opcional. La aplicación funciona sin él utilizando sugerencias locales, pero se necesita para consultar un modelo de lenguaje desde el mismo equipo donde se abre la página.

Descarga Ollama desde https://ollama.com/download y luego instala un modelo:

```bash
ollama pull qwen3:4b
ollama list
```

La aplicación usa automáticamente el host de la URL abierta: una página en `http://192.168.0.3:5173` consulta Ollama en `http://192.168.0.3:11434`, mientras que una página en `http://localhost:5173` consulta `localhost:11434`. Si Ollama está en una máquina distinta al servidor web, se puede sobrescribir con `VITE_OLLAMA_HOST_IP` o `VITE_OLLAMA_URL`. Ollama también debe aceptar conexiones de la red y el firewall debe permitir el puerto `11434`.

## Instalación

```bash
git clone https://github.com/nikow12/dw2-proyecto.git
cd dw2-proyecto
npm install
```

## Ejecución en desarrollo

```bash
npm run dev
```

Abre normalmente `http://localhost:5173`.

Para usar Ollama del host desde una máquina virtual, copia `.env.example` como `.env`, confirma la IP del host y reinicia Vite. Vite no funciona como proxy de Ollama: el navegador se conecta directamente al puerto `11434` del host.

Para permitir acceso desde otros equipos de la red:

```bash
npm run dev -- --host 0.0.0.0
```

## Compilación para producción

```bash
npm run build
```

Los archivos optimizados quedan en `dist/`.

Para revisar la compilación localmente:

```bash
npm run preview
```

## Datos del inventario

Los productos se guardan en el `localStorage` del navegador. Cada navegador o equipo mantiene su propia copia. El proyecto no incluye base de datos ni sincronización entre usuarios.
