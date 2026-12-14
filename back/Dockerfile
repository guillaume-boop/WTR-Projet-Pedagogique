FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

EXPOSE 3000

# Migrations puis fixtures à chaque démarrage : un clone propre a une base à jour et ses comptes de test.
# Le seed fait des upserts : le relancer ne crée pas de doublon et ne touche pas aux données existantes.
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && node dist/server.js"]
