# Stage 1: Build the React/Vite application
FROM node:20-slim AS build
WORKDIR /app

# Copy package metadata and lockfile
COPY package*.json ./

# Install dependencies cleanly
RUN npm ci

# Copy source and config files
COPY . .

# Build the React + TypeScript app for production
RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port and start Nginx
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
