FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY tsconfig.json ./
COPY src ./src
RUN npm install --no-save typescript && npx tsc -p tsconfig.json
ENV NODE_ENV=production
CMD ["node", "dist/server.js"]
