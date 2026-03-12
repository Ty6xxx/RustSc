FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy source code
COPY tsconfig.json ./
COPY src/ ./src/

# Build
RUN npm run build

# Clean up dev dependencies
RUN npm prune --production

EXPOSE 3000

CMD ["node", "dist/index.js"]
