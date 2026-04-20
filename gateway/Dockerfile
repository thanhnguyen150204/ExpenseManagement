# API Gateway — Dockerfile

FROM node:20-alpine
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production
COPY src/ ./src/
EXPOSE 8080
CMD ["node", "src/index.js"]