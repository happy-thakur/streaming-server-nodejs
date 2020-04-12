//
//  Created by Mingliang Chen on 19/4/11.
//  illuspas[a]gmail.com
//  Copyright (c) 2019 Nodemedia. All rights reserved.
//

const { spawn } = require('child_process');
const streamModel = require('../../../models/streamKey.model');

function pullStream(req, res, next) {

  let url = req.body.url;
  let app = req.body.app;
  let name = req.body.name;
  if (url && app && name) {
    this.nodeEvent.emit('relayPull', url, app, name);
    res.json({
      success: true,
      msg: "Started"
    });
  } else {
    res.sendStatus(400);
  }
}

function pushStream(req, res, next) {
  let url = req.body.url;
  let app = req.body.app;
  let name = req.body.name;
  if (url && app && name) {
    this.nodeEvent.emit('relayPush', url, app, name);
    res.json({
      success: true,
      msg: "Started"
    });
  } else {
    res.sendStatus(400);
  }
}

function restartAllPush(req, res, next) {
  let urls = req.body.urls || [];
  let app = req.body.app;
  let name = req.body.name;
  if (app && name) {
    urls.forEach((url) => {
      this.nodeEvent.emit('relayPush', url, app, name);
    })
    res.json({
      success: true,
      msg: "Started"
    });
  } else {
    res.sendStatus(400);
  }
}

async function restartAllPull(req, res, next) {
  let url = (req.body.url && req.body.url.url) || '';
  let app = req.body.app;
  let name = req.body.name;
  if (app && name) {
    let argv = ['-re', '-i', url, '-c', 'copy', '-metadata', 'creator="OBS Studio"', '-f', 'flv', 
    `${process.env.RTMP_PROTOCOL}://${process.env.server_host}:${process.env.RTMP_PORT}/${app}/${name}`];

    var ffmpeg_exec = spawn(process.env.FFMPEG_PATH, argv);
    ffmpeg_exec.on('error', (e) => {
      console.log(e);
    });

    ffmpeg_exec.stdout.on('data', (data) => {
    });

    ffmpeg_exec.stderr.on('data', (data) => {
    });

    ffmpeg_exec.on('close', (code) => {
      console.log('*****------------[Relay end] id');
      ffmpeg_exec.kill();
    });
    await streamModel.update({ channelName: app, streamKey: name }, { $set: { pullStarted: true, pullUrl: { url: url, pid: ffmpeg_exec.pid } } });

    // this.nodeEvent.emit('relayPull', url, app, name);
    res.json({
      success: true,
      msg: "Started"
    });
  } else {
    res.sendStatus(400);
  }
}

module.exports = {
  pullStream,
  pushStream,
  restartAllPush,
  restartAllPull
};