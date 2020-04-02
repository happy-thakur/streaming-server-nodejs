//
//  Created by Mingliang Chen on 19/4/11.
//  illuspas[a]gmail.com
//  Copyright (c) 2019 Nodemedia. All rights reserved.
//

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

module.exports = {
  pullStream,
  pushStream,
  restartAllPush
};