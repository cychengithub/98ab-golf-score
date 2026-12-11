FROM node:22-alpine
WORKDIR /app
COPY package.json server.js ./
COPY public ./public
COPY data/initial_state.json ./data/initial_state.json
EXPOSE 3080
CMD ["node", "server.js"]
