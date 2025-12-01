FROM node:20-alpine
WORKDIR /srv
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5002
CMD ["node", "src/server.js"]
