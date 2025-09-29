# --- ETAPA BASE ---
# Utiliza la imagen oficial de Node.js 18 basada en Alpine Linux como base para la primera etapa.
# Esta etapa se llama 'base'.
FROM node:18-alpine AS base

# Instala libc6-compat, una biblioteca de compatibilidad comúnmente necesaria
# para herramientas de construcción en Alpine Linux.
RUN apk add --no-cache libc6-compat

# Establece el directorio de trabajo dentro del contenedor a /app.
# Todos los comandos posteriores se ejecutarán en este directorio.
WORKDIR /app

# Copia los archivos package.json y package-lock.json (si existe) desde el directorio local
# al directorio de trabajo (/app) dentro del contenedor.
# Esto se hace antes de copiar el resto del código para aprovechar la caché de capas de Docker.
COPY package*.json ./

# --- ETAPA DEPENDENCIAS ---
# Utiliza la etapa 'base' como base para una nueva etapa llamada 'dependencies'.
FROM base AS dependencies
# Ejecuta 'npm ci' para instalar solo las dependencias de producción.
# Se ejecuta en la etapa 'dependencies', que ya tiene las dependencias de Node.js.
RUN npm ci

# --- ETAPA DE CONSTRUCCIÓN ---
# Utiliza la etapa 'base' como base para una nueva etapa llamada 'builder'.
FROM base AS builder
# Copia la carpeta node_modules instalada en la etapa 'dependencies'
# al directorio de trabajo actual en esta etapa 'builder'.
COPY --from=dependencies /app/node_modules ./node_modules
# Copia todos los archivos del directorio local (.) al directorio de trabajo (/app)
# dentro del contenedor de esta etapa. Esto incluye el código fuente de la aplicación Next.js.
COPY . .
# Ejecuta el script de construcción definido en package.json (por ejemplo, "build": "next build").
# Esto genera la versión lista para producción de la aplicación, idealmente usando el output 'standalone'.
RUN npm run build

# --- ETAPA FINAL (RUNNER) ---
# Utiliza la etapa 'base' como base para la imagen final, llamada 'runner'.
FROM base AS runner
# Establece la variable de entorno NODE_ENV a 'production'.
ENV NODE_ENV=production

# Crea un grupo de sistema llamado 'nodejs' con GID 1001.
RUN addgroup --system --gid 1001 nodejs
# Crea un usuario de sistema llamado 'nextjs' con UID 1001 y lo asigna al grupo 'nodejs'.
RUN adduser --system --uid 1001 nextjs

# Copia la carpeta 'public' desde la etapa 'builder' al directorio actual en esta etapa final.
COPY --from=builder /app/public ./public
# Copia la carpeta standalone generada por Next.js desde la etapa 'builder' a la raíz de la etapa final,
# manteniendo el propietario 'nextjs' y el grupo 'nodejs'.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Copia la carpeta de recursos estáticos generados por Next.js desde la etapa 'builder' a la etapa final,
# manteniendo el propietario 'nextjs' y el grupo 'nodejs'.
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Cambia el usuario que ejecutará los comandos siguientes (y el CMD) a 'nextjs'.
# Esto es una práctica de seguridad para evitar correr como root.
USER nextjs

# Expone el puerto 3000 al entorno externo al contenedor.
# Esto es informativo para el usuario y orquestadores como Docker Compose.
EXPOSE 3000

# Define el comando por defecto que se ejecutará cuando se inicie un contenedor
# a partir de esta imagen final. Ejecuta el archivo server.js generado por el output standalone de Next.js.
CMD ["node", "server.js"]