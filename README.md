# Transparent Video Converter

Web independiente para convertir MP4 a WebM VP9 con canal alfa.

## Despliegue en Render
1. Crea un repositorio NUEVO en GitHub.
2. Sube el contenido de este ZIP (no subas el ZIP dentro del repositorio).
3. En Render: New + -> Blueprint si vas a usar `render.yaml`, o New + -> Web Service.
4. Conecta el repositorio.
5. Build Command: `npm install`
6. Start Command: `npm start`
7. Deploy.

No necesita API Key de ElevenLabs ni APP_TOKEN. Es un servicio separado.

## Uso
Abre la URL de Render, selecciona un MP4, elige el color del fondo exterior (por defecto #333333) y pulsa Convertir. Descarga un archivo WebM.

## Importante sobre el fondo
Esta versión usa chroma key por color. Funciona cuando el fondo a quitar tiene un color uniforme. Si el fondo es un patrón de tablero con varios grises, ajusta el color/intensidad o habrá que ampliar el algoritmo para detectar ambos tonos. Los resultados deben revisarse: el chroma key puede afectar elementos que compartan el color elegido.

El servidor limita las cargas a 200 MB. Render Free puede tener límites de recursos y almacenamiento temporal; para vídeos largos o grandes conviene un plan con más recursos.
