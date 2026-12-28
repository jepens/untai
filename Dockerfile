# Tahap 1: membuat berkas aplikasi.
FROM node:26-alpine AS buat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Tahap 2: hanya berkas jadinya yang dipakai, tanpa Node.
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=buat /app/dist /usr/share/nginx/html
EXPOSE 80
