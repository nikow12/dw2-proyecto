# NOVA Stock

NOVA Stock es una aplicación frontend ligera para administrar el inventario de una tienda y taller tecnológico. Permite registrar productos, editar existencias, filtrar por categoría, detectar niveles bajos de stock y calcular el valor total del inventario en bolivianos.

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

La interfaz consulta por defecto `http://127.0.0.1:11434`. También puede configurarse otra URL usando `VITE_OLLAMA_URL`. Para usuarios en otras máquinas se recomienda colocar Ollama detrás de un proxy o backend, en lugar de exponer directamente su puerto.

Los productos se guardan localmente en el navegador mediante `localStorage`; no existe una base de datos incluida en este proyecto.
