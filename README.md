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

Ollama normalmente atiende en `http://127.0.0.1:11434`. El frontend se conecta únicamente a esa dirección local; no incluye proxy ni backend.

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

Los archivos optimizados quedan en `dist/`.

Para revisar la compilación localmente:

```bash
npm run preview
```

## Datos del inventario

Los productos se guardan en el `localStorage` del navegador. Cada navegador o equipo mantiene su propia copia. El proyecto no incluye base de datos ni sincronización entre usuarios.
