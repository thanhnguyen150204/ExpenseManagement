FROM node:20-alpine
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production
COPY src/ ./src/
EXPOSE 5005
CMD ["node", "src/index.js"]
