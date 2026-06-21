FROM node:20-alpine AS base
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/api/package.json ./apps/api/package.json
RUN npm install

COPY . .
RUN npm run prisma:generate -w apps/api
RUN npm run build -w packages/shared && npm run build -w apps/api

EXPOSE 4000
CMD ["sh", "-c", "npm run prisma:migrate -w apps/api && npm run prisma:seed -w apps/api && npm run start -w apps/api"]
