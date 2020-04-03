### STAGE 1: Build ###
# We label our stage as 'builder'
FROM node:10.16.3-alpine as builder

MAINTAINER Suryansh Singh <suryanshsinghstudy@gmail.com>

WORKDIR /ng-app

COPY package*.json ./

## Storing node modules on a separate layer will prevent unnecessary npm installs at each build
RUN npm i
RUN npm  i --only=dev

COPY . .

## Build the angular app in production mode and store the artifacts in dist folder
RUN npm run build

### STAGE 2: Setup ###

FROM nginx:alpine

COPY nginx.conf /etc/nginx/nginx.conf

WORKDIR /usr/share/nginx/html

COPY --from=builder /ng-app/dist/streaming .

EXPOSE 80
