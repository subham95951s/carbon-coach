FROM node:20-alpine
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY apps/web/package.json ./apps/web/package.json
RUN npm install
COPY . .
RUN npm run build -w apps/web
EXPOSE 5173
CMD ["npm", "run", "preview", "-w", "apps/web"]
