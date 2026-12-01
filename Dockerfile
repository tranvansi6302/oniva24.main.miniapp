# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

# Install libc compatibility for native binaries
RUN apk add --no-cache libc6-compat

# Install pnpm
RUN npm install -g pnpm@10.33.0

# Copy package files, configuration, and lockfiles
COPY package.json pnpm-lock.yaml* .npmrc* pnpm-workspace.yaml* ./

# Install dependencies
RUN pnpm install --frozen-lockfile || pnpm install

# Copy application source code
COPY . .

# Build application (vite build reads .env / .env.production)
RUN pnpm build

# Stage 2: Serve with Nginx
FROM nginx:alpine AS runner

# Clean default html
RUN rm -rf /usr/share/nginx/html/*

# Copy build output from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
