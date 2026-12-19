# Casa Verde Stock

Casa Verde Stock es una aplicación frontend ligera para administrar el inventario de un vivero y tienda de jardinería. Permite registrar plantas, semillas, sustratos, herramientas e insumos; editar existencias, filtrar por categoría, detectar niveles bajos de stock y calcular el valor total del inventario en bolivianos.

Incluye un asistente de inventario conectado opcionalmente a Ollama. La aplicación detecta los modelos disponibles en Ollama y prioriza modelos Qwen cuando están instalados. Si Ollama no está disponible, muestra sugerencias locales basadas en el stock mínimo y objetivo.

## Tecnologías

- Vue 3
- Vite
- JavaScript
- Lucide Vue Next
- Ollama opcional para consultas locales

## Desarrollo

```bash
npm install
npm run dev
```

## Compilación para producción

```bash
npm run build
```

La versión lista para publicar se genera en `dist/`. Puede servirse con Nginx, por ejemplo en el puerto 8080.

## Ollama

El chatbot ofrece un selector entre dos destinos: `Ollama del servidor (Nginx)` usa la ruta `/ollama` del servidor que publica la página; `Ollama de este equipo` usa `http://127.0.0.1:11434` en el equipo que abrió el navegador. Para cambiar la ruta del servidor se puede definir `VITE_OLLAMA_SERVER_URL` durante la compilación. Nginx debe reenviar `/ollama/` hacia el Ollama del servidor.

Los productos se guardan localmente en el navegador mediante `localStorage`; no existe una base de datos incluida en este proyecto.
