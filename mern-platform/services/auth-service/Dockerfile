FROM node:20-alpine
WORKDIR /srv
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5001
CMD ["node", "src/server.js"]
