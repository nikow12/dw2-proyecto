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
- Selector entre Ollama del servidor y Ollama del equipo local.

## Requisitos previos

### Node.js y npm

Se requiere Node.js 18 o superior. npm se instala junto con Node.js.

```bash
node --version
npm --version
```

Descarga Node.js desde https://nodejs.org/.

### Ollama

Ollama es opcional. La aplicación funciona sin él utilizando sugerencias locales, pero se necesita para consultar un modelo de lenguaje.

Descarga Ollama desde https://ollama.com/download y luego instala un modelo:

```bash
ollama pull qwen3:4b
ollama list
```

Ollama normalmente atiende en `http://127.0.0.1:11434`.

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

Para permitir acceso desde otros equipos de la red:

```bash
npm run dev -- --host 0.0.0.0
```

## Compilación para producción

```bash
npm run build
```

Los archivos optimizados quedan en `dist/`. Esa carpeta es suficiente para publicarla con Nginx; no es necesario copiar `node_modules/` al servidor estático.

Para revisar la compilación localmente:

```bash
npm run preview
```

## Configuración de Ollama

La interfaz tiene dos opciones:

- **Ollama del equipo local**: usa `http://127.0.0.1:11434` en la máquina que abrió el navegador.
- **Ollama del servidor**: usa la ruta `/ollama` del servidor que publica la página.

Para el modo servidor, Nginx debe reenviar la ruta al Ollama local del servidor:

```nginx
location /ollama/ {
    proxy_pass http://127.0.0.1:11434/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

El frontend usa `/ollama` por defecto. Si la ruta es diferente, define `VITE_OLLAMA_SERVER_URL` antes de compilar. No se recomienda exponer directamente el puerto `11434` a toda la red.

## Publicación con Nginx en el puerto 8080

Después de `npm run build`, copia el contenido de `dist/` a la carpeta pública de Nginx, por ejemplo `/usr/share/nginx/html/`.

```nginx
server {
    listen 8080;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /ollama/ {
        proxy_pass http://127.0.0.1:11434/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Los usuarios podrán acceder con `http://IP_DEL_SERVIDOR:8080`.

## Datos del inventario

Los productos se guardan en el `localStorage` del navegador. Cada navegador o equipo mantiene su propia copia. El proyecto no incluye base de datos ni sincronización entre usuarios.
