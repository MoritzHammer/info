FROM alpine:3.20 AS build
# Das Bauhaus-Kit-Theme braucht Hugo ab 0.124; Alpine liefert je nach Version weniger.
ARG HUGO_VERSION=0.140.2
RUN apk add --no-cache curl chromium python3 \
 && case "$(uname -m)" in x86_64) A=amd64;; aarch64) A=arm64;; esac \
 && curl -fsSL "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_${HUGO_VERSION}_linux-${A}.tar.gz" | tar xz -C /usr/local/bin hugo
WORKDIR /src
COPY . .
RUN hugo --minify \
 && sh tools/make-cv.sh /src/public chromium \
 && chmod -R a+rX /src/public

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/public/ /usr/share/nginx/html/
RUN chmod -R a+rX /usr/share/nginx/html
