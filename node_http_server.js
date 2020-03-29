//
//  Created by Mingliang Chen on 17/8/1.
//  illuspas[a]gmail.com
//  Copyright (c) 2018 Nodemedia. All rights reserved.
//


const Fs = require('fs');
const path = require('path');
const Http = require('http');
const Https = require('https');
const WebSocket = require('ws');
const Express = require('express');
const bodyParser = require('body-parser');
const NodeFlvSession = require('./streaming/node_flv_session');
const HTTP_PORT = 80;
const HTTPS_PORT = 443;
const HTTP_MEDIAROOT = './streaming/media';
const Logger = require('./streaming/node_core_logger');
const context = require('./streaming/node_core_ctx');

// for server
var mongoose = require('mongoose');
var dbConfig = require('./config/database');
var cors = require('cors');
var passport = require('passport');
var cookieParser = require('cookie-parser');

var checkAvailableStreamMiddleware = require('./middlewares/checkAvailableStream.middleware');

var authRoute = require('./routes/auth.route');
var manageRoute = require('./routes/manage.route');
var channelRoute = require('./routes/channel.route');
var streamRoute = require('./routes/stream.route');

const streamController = require('./controllers/stream.controller');

const streamsRoute = require('./streaming/api/routes/streams');
const serverRoute = require('./streaming/api/routes/server');
const relayRoute = require('./streaming/api/routes/relay');
const streamModel = require('./models/streamKey.model');

const channelController = require('./controllers/channel.controller');
const authController = require('./controllers/user.controller');

mongoose.connect(process.env.DB_URL, { useCreateIndex: true, useNewUrlParser: true, useUnifiedTopology: true });
// mongoose.set("debug", true);


class NodeHttpServer {
  constructor(config) {

    this.port = config.http.port || HTTP_PORT;
    this.mediaroot = config.http.mediaroot || HTTP_MEDIAROOT;
    this.config = config;

    // mongoose.connect(process.env.DB_URL, { useCreateIndex: true, useNewUrlParser: true, useUnifiedTopology: true });


    let app = Express();
    // view engine setup
    
    app.set('views', path.join(__dirname, 'views'));
    app.engine('html', require('ejs').renderFile);
    app.set('view engine', 'html');
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: false }));
    app.use(cors());
    app.use(cookieParser());
    app.use(passport.initialize());

    // init the mongo data

    channelController.createInitChannel()
    .catch(err => {
      console.error(err);
    });
    authController.initUser()
    .catch(err => {
      console.error(err);
    });
    
    app.all('*', (req, res, next) => {
      res.header("Access-Control-Allow-Origin", this.config.http.allow_origin);
      res.header("Access-Control-Allow-Headers", "Content-Type,Content-Length, Authorization, Accept,X-Requested-With");
      res.header("Access-Control-Allow-Methods", "PUT,POST,GET,DELETE,OPTIONS");
      res.header("Access-Control-Allow-Credentials", true);
      req.method === "OPTIONS" ? res.sendStatus(200) : next();
    });

    app.get('*.flv', (req, res, next) => {
      req.nmsConnectionType = 'http';
      this.onConnect(req, res);
    });

    console.log("Hey we are here ****");
    app.use('/images', Express.static(path.join(__dirname, `/images`)));


    
    let adminEntry = path.join(__dirname + '/public/admin/index.html');
    if (Fs.existsSync(adminEntry)) {
      console.log(adminEntry);
      app.get('/admin/*', (req, res) => {
        console.log("sending files")
        res.sendFile(adminEntry);
      });
    }

    // if (this.config.auth && this.config.auth.api) {
    //   app.use(['/api/*', '/static/*', '/admin/*']);
    // }

    app.get('/player', async (req, res) => {
      if (req.query.url) {
        let streamData;
        if (req.query.streamId) {
          streamData = await streamModel.findById(req.query.streamId);
        }
        res.render('index.html', { streamData: streamData,url: req.query.url, getURL: req.query.getURL, timeInterval: req.query.timeInterval, serverUrl: process.env.server_url, streamId: req.query.streamId });
      } else {
        res.render('index');
      }
    });

    app.use('/api/auth', authRoute);
    app.use('/api/open/stream/:streamId/get-basic-info', streamController.getBasicInfo);

    app.use('/api/manage', passport.authenticate('jwt', { session: false}), manageRoute);
    app.use('/api/manage/channel', passport.authenticate('jwt', { session: false}), channelRoute);
    app.use('/api/manage/stream', passport.authenticate('jwt', { session: false}), streamRoute);
    app.use('/api/streams', passport.authenticate('jwt', { session: false}), checkAvailableStreamMiddleware.checkChannelAndStream, streamsRoute(context));
    app.use('/api/server', passport.authenticate('jwt', { session: false}), serverRoute(context));
    app.use('/api/relay', checkAvailableStreamMiddleware.checkChannelAndStream, checkAvailableStreamMiddleware.checkBeforeRelay, relayRoute(context));
    // app.post('/api/push-all-relay', relayController.restartAllPush.bind(context));


    app.use(Express.static(path.join(__dirname + '/public')));
    app.use('/recordings', Express.static(path.resolve(process.env.RECORDING_PATH)));
    app.use(Express.static(this.mediaroot));
    if (config.http.webroot) {
      app.use(Express.static(config.http.webroot));
    }

    // catch 404 and forward to error handler
    app.use(function(req, res, next) {
      var err = new Error('Not Found');
      err.status = 404;
      next(err);
    });

    // error handler
    app.use(function(err, req, res, next) {
      // set locals, only providing error in development
      res.locals.message = err.message;
      res.locals.error = req.app.get('env') === 'development' ? err : {};

      // render the error page
      res.status(err.status || 500);
      res.render('error.html');
    });

    this.httpServer = Http.createServer(app);

    /**
     * ~ openssl genrsa -out privatekey.pem 1024
     * ~ openssl req -new -key privatekey.pem -out certrequest.csr 
     * ~ openssl x509 -req -in certrequest.csr -signkey privatekey.pem -out certificate.pem
     */
    if (this.config.https) {
      let options = {
        key: Fs.readFileSync(this.config.https.key),
        cert: Fs.readFileSync(this.config.https.cert)
      };
      this.sport = config.https.port ? config.https.port : HTTPS_PORT;
      this.httpsServer = Https.createServer(options, app);
    }
  }

  run() {
    this.httpServer.listen(this.port, () => {
      Logger.log(`Node Media Http Server started on port: ${this.port}`);
    });

    this.httpServer.on('error', (e) => {
      Logger.error(`Node Media Http Server ${e}`);
    });

    this.httpServer.on('close', () => {
      Logger.log('Node Media Http Server Close.');
    });

    this.wsServer = new WebSocket.Server({ server: this.httpServer });

    this.wsServer.on('connection', (ws, req) => {
      req.nmsConnectionType = 'ws';
      this.onConnect(req, ws);
    });

    this.wsServer.on('listening', () => {
      Logger.log(`Node Media WebSocket Server started on port: ${this.port}`);
    });
    this.wsServer.on('error', (e) => {
      Logger.error(`Node Media WebSocket Server ${e}`);
    });

    if (this.httpsServer) {
      this.httpsServer.listen(this.sport, () => {
        Logger.log(`Node Media Https Server started on port: ${this.sport}`);
      });

      this.httpsServer.on('error', (e) => {
        Logger.error(`Node Media Https Server ${e}`);
      });

      this.httpsServer.on('close', () => {
        Logger.log('Node Media Https Server Close.');
      });

      this.wssServer = new WebSocket.Server({ server: this.httpsServer });

      this.wssServer.on('connection', (ws, req) => {
        req.nmsConnectionType = 'ws';
        this.onConnect(req, ws);
      });

      this.wssServer.on('listening', () => {
        Logger.log(`Node Media WebSocketSecure Server started on port: ${this.sport}`);
      });
      this.wssServer.on('error', (e) => {
        Logger.error(`Node Media WebSocketSecure Server ${e}`);
      });
    }

    context.nodeEvent.on('postPlay', (id, args) => {
      context.stat.accepted++;
    });

    context.nodeEvent.on('postPublish', (id, args) => {
      context.stat.accepted++;
    });

    context.nodeEvent.on('doneConnect', (id, args) => {
      let session = context.sessions.get(id);
      let socket = session instanceof NodeFlvSession ? session.req.socket : session.socket;
      context.stat.inbytes += socket.bytesRead;
      context.stat.outbytes += socket.bytesWritten;
    });
  }

  stop() {
    this.httpServer.close();
    if (this.httpsServer) {
      this.httpsServer.close();
    }
    context.sessions.forEach((session, id) => {
      if (session instanceof NodeFlvSession) {
        session.req.destroy();
        context.sessions.delete(id);
      }
    });
  }

  onConnect(req, res) {
    let session = new NodeFlvSession(this.config, req, res);
    session.run();

  }
}


// Mongoose connecting event
mongoose.connection.on('connecting', function () {
  //logger.info('Mongoose connecting ');
  console.info('Mongoose connecting');
});

// Mongoose conneccted event
mongoose.connection.on('connected', function () {
 // logger.info('Mongoose connected ' );
  console.info('Mongoose connected ');
});

// Mongoose open event
mongoose.connection.once('open', function () {
//  logger.info('Mongoose connection opened ');
  console.info('Mongoose connection opened ');
});

// Mongoose reconnected event
mongoose.connection.on('reconnected', function () {
//   logger.info('Mongoose reconnected ');
  console.info('Mongoose reconnected ');
});

// Mongoose disconnected event
mongoose.connection.on('disconnected', function () {
//  logger.info('Mongoose disconnected');
  console.info('Mongoose disconnected');
});

// Mongoose error event
mongoose.connection.on('error', function (error) {
//  logger.error('Mongoose: ' + error);
  console.error('Mongoose: ' + error);
  mongoose.disconnect();
});



module.exports = NodeHttpServer;