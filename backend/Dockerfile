FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache ffmpeg
COPY package*.json ./
RUN npm install
COPY . .
RUN mkdir -p uploads media
EXPOSE 5000
CMD ["npm", "start"]
