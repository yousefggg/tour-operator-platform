FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps --no-audit
COPY public public
COPY src src
COPY tsconfig.json .
ENV GENERATE_SOURCEMAP=false DISABLE_ESLINT_PLUGIN=true
RUN npm run build
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
