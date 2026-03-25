# Use Node.js 25 as base image
FROM node:25-slim

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install --production

# Bundle app source
COPY . .

# App runs on port 3000 by default (as per app.js)
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Start the application
CMD [ "node", "app.js" ]
