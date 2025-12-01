FROM node:20-alpine
WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install --production

# Copy source
COPY . .

ENV PORT=4002
EXPOSE 4002

CMD ["node", "server.js"]
