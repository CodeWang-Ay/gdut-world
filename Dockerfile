FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY campuses/dongfeng-road/package.json campuses/dongfeng-road/
COPY campuses/jieyang/package.json campuses/jieyang/
COPY campuses/longdong/package.json campuses/longdong/
COPY campuses/panyu/package.json campuses/panyu/
COPY campuses/shahe/package.json campuses/shahe/
COPY campuses/university-town/package.json campuses/university-town/
RUN npm ci --include=dev --no-audit --no-fund

FROM deps AS build
COPY . .
RUN npm run build

FROM build AS protected
ARG PUBLIC_HOST
RUN npm run build:public -- --host "$PUBLIC_HOST"

FROM nginx:alpine AS public
COPY --from=protected /app/dist-public/ /usr/share/nginx/html/
EXPOSE 80

# Local preview with the existing race API and a persistent SQLite directory.
FROM deps AS local
COPY --from=build /app/dist/ dist/
COPY tools/serve.mjs tools/
COPY packages/ packages/
COPY campuses/university-town/race/ campuses/university-town/race/
COPY campuses/university-town/src/*.js campuses/university-town/src/
RUN mkdir /data && chown node:node /data
ENV RACE_DB_PATH=/data/.race.sqlite
USER node
EXPOSE 5150
CMD ["node", "tools/serve.mjs", "--container"]
