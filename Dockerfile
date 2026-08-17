FROM node:20-bookworm

WORKDIR /app

COPY server/package.json server/package-lock.json ./server/
COPY client/package.json client/package-lock.json ./client/

RUN npm ci --prefix server
RUN npm ci --prefix client

COPY server ./server
COPY client ./client

RUN npx --prefix server prisma generate
RUN npm run build --prefix client
RUN npm run build --prefix server

ENV PORT=4000
EXPOSE 4000

WORKDIR /app/server
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && node dist/index.js"]
