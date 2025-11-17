# ---------- Stage 1: Build React App ----------
    FROM node:20-alpine AS build

    WORKDIR /app
    
    # Copy dependency files first
    COPY package*.json ./
    
    # Install ALL dependencies, including devDependencies (needed for Tailwind)
    RUN npm install
    
    # Copy the rest of the app
    COPY . .
    
    # Build React app
    RUN npm run build
    
    # ---------- Stage 2: Serve via Nginx ----------
    FROM nginx:alpine
    
    # Copy built assets
    COPY --from=build /app/build /usr/share/nginx/html
    
    # Copy custom nginx config (if present)
    COPY nginx.conf /etc/nginx/conf.d/default.conf
    
    # Expose port 3000 for Docker Compose
    EXPOSE 3000
    
    CMD ["nginx", "-g", "daemon off;"]