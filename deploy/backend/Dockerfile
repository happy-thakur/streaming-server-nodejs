
FROM node:10.16.3-alpine as builder

WORKDIR /tmp

COPY package*.json ./

RUN npm install --unsafe-perm --silent
RUN npm install -D --unsafe-perm --silent

COPY . .

FROM ubuntu:16.04

MAINTAINER Suryansh Singh <suryanshsinghstudy@gmail.com>

RUN sed 's/main$/main universe/' -i /etc/apt/sources.list
RUN apt-get update
RUN apt-get upgrade -yqq

# install packages
RUN apt-get install -yqq ffmpeg
RUN ffmpeg -version

RUN apt-get install -yqq curl

RUN curl -sL https://deb.nodesource.com/setup_10.x -o nodesource_setup.sh
RUN bash nodesource_setup.sh

# and install node
RUN apt-get install -yqq nodejs
RUN node -v

#RUN apt-get install -yqq npm

# Creating a directory inside the base image and defining as the base directory
WORKDIR /app/streaming

# Copying the files of the root directory into the base directory
ADD . /app

RUN pwd

RUN npm install pm2@3.5.0 -g --silent

COPY --from=builder /tmp/node_modules /app/node_modules
RUN ls -al /app
#COPY --from=builder /tmp/node_modules /app/streaming/node_modules
RUN ls -al /app/streaming

VOLUME ["/var/log"]
VOLUME ["/recordings"]
VOLUME ["/media"]

# Starting the pm2 process and keeping the docker container alive
#CMD npm run start
CMD pm2 start ecosystem.config.js && tail -f /dev/null

# Exposing the RestAPI port
EXPOSE 8441
EXPOSE 1931
EXPOSE 3011