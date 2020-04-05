# installing dependencies

cd backend;
npm i

cd streaming;
npm i

npm install pm2@3.5.0 -g --silent

pm2 start app.js
