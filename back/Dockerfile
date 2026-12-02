FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

EXPOSE 3000

# Les migrations sont appliquées à chaque démarrage : un clone propre obtient une base à jour.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
