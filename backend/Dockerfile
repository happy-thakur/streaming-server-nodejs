FROM ubuntu:16.04

MAINTAINER Suryansh Singh <suryanshsinghstudy@gmail.com>

RUN sed 's/main$/main universe/' -i /etc/apt/sources.list
RUN apt-get update
RUN apt-get upgrade -yqq

# install packages
RUN apt-get install -yqq ffmpeg
RUN ffmpeg -version
# and install node
RUN apt-get install -yqq nodejs

# Creating a directory inside the base image and defining as the base directory
WORKDIR /app

# Copying the files of the root directory into the base directory
ADD . /app

RUN cd streaming
RUN npm install pm2@3.5.0 -g --silent
RUN npm install --unsafe-perm --silent
RUN npm install -D --unsafe-perm --silent

VOLUME ["/var/log"]
VOLUME ["/recordings"]
VOLUME ["/media"]

# Starting the pm2 process and keeping the docker container alive
CMD npm run start-1

# Exposing the RestAPI port
EXPOSE 8441
EXPOSE 1931
EXPOSE 3011
