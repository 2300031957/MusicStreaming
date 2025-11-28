FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

# install static server
RUN npm install -g serve

# serve the built frontend
CMD ["serve", "-s", "dist", "-l", "80"]

EXPOSE 80