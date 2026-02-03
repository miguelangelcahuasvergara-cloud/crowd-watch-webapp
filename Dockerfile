# Fase de construcción
FROM oven/bun:latest AS build

WORKDIR /app

# Copiar archivos necesarios para instalación de dependencias
COPY package.json bun.lockb* ./
COPY src/node-scripts/fuse-react-message.js src/node-scripts/
COPY .env ./

# Instalar dependencias
RUN bun install

# Copiar todo el código fuente
COPY . .

# Compilar la aplicación
RUN bun run build

# Copiar imágenes de Leaflet al directorio de compilación
RUN mkdir -p build/images && cp -r node_modules/leaflet/dist/images/* build/images/

# Fase de producción
FROM node:18-alpine AS production

WORKDIR /app

# Copiar archivos de compilación desde la fase anterior
COPY --from=build /app/build /app/build

# Instalar servidor de archivos estáticos
RUN npm install -g serve

# Exponer el puerto de la aplicación
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["serve", "-s", "build", "-l", "3000"]
