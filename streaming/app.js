const os = require("os");
var fs = require("fs");
const dotenv = require('dotenv');
const rp = require('request-promise');
const streamController = require('../controllers/stream.controller');

if (fs.existsSync(".env")) {
  dotenv.config({ path: ".env" });
  console.log(process.env.NODE_ENV_STREAM);

  if (process.env.NODE_ENV_STREAM === 'production') {
    console.log("######### Using production.env file to supply config environment variables #########");
    dotenv.config({ path: "production.env" });
  } else {
    console.log("######### Using .env file to supply config environment variables #########");
  }
  console.log(process.env.RECORDING_PATH)
  console.log(process.env.DB_URL);
}


const NodeMediaServer = require('./node_media_server');
const streamKey = require('../models/streamKey.model');
const Logger = require('../streaming/node_core_logger');
const moment = require("moment");

const shelljs = require("shelljs")
const { spawn } = require('child_process');

const FFMPEG_PATH = process.env.FFMPEG_PATH;
// const FFMPEG_PATH = '/snap/bin/ffmpeg';
const appNames = [];

console.log(`******************${process.env.TOTAL_NO_OF_LIVES}`);
process.env.TOTAL_NO_OF_LIVES = process.env.TOTAL_NO_OF_LIVES || 5;
for (let i=0; i<process.env.TOTAL_NO_OF_LIVES; i++) {
  console.log(`--------live${(i+1)}`);
  appNames.push(`live${(i+1)}`);
}

const config = {
  logType: 0,
  rtmp: {
    port: process.env.RTMP_PORT,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60
  },
  http: {
    port: process.env.PORT,
    mediaroot: './media',
    webroot: './www',
    allow_origin: '*'
  },
  https: {
    port: process.env.SSL_PORT,
    key: './privatekey.pem',
    cert: './certificate.pem',
  },
  auth: {
    api: true,
    api_user: 'admin',
    api_pass: 'admin',
    play: false,
    publish: false,
    secret: 'nodemedia2017privatekey'
  },
  trans: {
    ffmpeg: FFMPEG_PATH,
    tasks: [
      // {
      //   app: 'live',
      //   ac: "aac",
      //   mp4: true,
      //   mp4Flags: '[movflags=faststart]'
      // },
      {
        app: 'live',
        vc: "copy",
        vcParam: [],
        ac: "aac",
        timeout: 10,
        acParam: ['-ab', '64k', '-ac', '1', '-ar', '44100'],
        rtmp:true,
        rtmpApp:'live',
        hls: true,
        hlsFlags: '[hls_time=4:hls_list_size=10:hls_flags=delete_segments]'
      }
    ]
  },
  relay: {
    ffmpeg: FFMPEG_PATH,
    tasks: [
      {
        app: 'live',
        mode: 'push',
        edge: `rtmp://a.rtmp.youtube.com/live2/fqsy-1kmm-3tpp-6fgq`,
        appendName: false
      },
      {
        app: 'live',
        mode: 'pull',
        edge: `rtmp://a.rtmp.youtube.com/live2/fqsy-1kmm-3tpp-6fgq`,
        appendName: false
      }
    ]
  }
};

appNames.forEach((ele) => {
  // config.trans.tasks.push({
  //   app: ele,
  //   ac: "aac",
  //   mp4: true,
  //   mp4Flags: '[movflags=faststart]'
  // });
  config.relay.tasks.push({
      app: ele,
      mode: 'push',
      edge: `rtmp://a.rtmp.youtube.com/live2/fqsy-1kmm-3tpp-6fgq`,
      appendName: false
  });
  config.relay.tasks.push({
      app: ele,
      mode: 'pull',
      edge: `rtmp://a.rtmp.youtube.com/live2/fqsy-1kmm-3tpp-6fgq`,
      appendName: false
  });
  config.trans.tasks.push({
    app: ele,
    vc: "copy",
    vcParam: [],
    ac: "aac",
    acParam: ['-ab', '64k', '-ac', '1', '-ar', '44100'],
    rtmp:true,
    rtmpApp: ele,
    hls: true,
    hlsFlags: '[hls_time=4:hls_list_size=10:hls_flags=delete_segments]'
  });
})

let nms = new NodeMediaServer(config)
nms.run();

nms.on('preConnect', (id, args) => {
  console.log('[NodeEvent on preConnect]', `id=${id} args=${JSON.stringify(args)}`);
  // let session = nms.getSession(id);
  // session.reject();
});

nms.on('postConnect', (id, args) => {
  console.log('[NodeEvent on postConnect]', `id=${id} args=${JSON.stringify(args)}`);
});

nms.on('doneConnect', (id, args) => {
  console.log('[NodeEvent on doneConnect]', `id=${id} args=${JSON.stringify(args)}`);
});

nms.on('prePublish', (id, StreamPath, args) => {
  console.log('[NodeEvent on prePublish]', `id=${id} StreamPath=${StreamPath} args=${JSON.stringify(args)}`);
});

nms.on('postPublish', async (id, StreamPath, args) => {
  try {
    console.log('[NodeEvent on postPublish]', `id=${id} StreamPath=${StreamPath} args=${JSON.stringify(args)}`);
    const parts = StreamPath.split("/");
    setTimeout(async() => {
      const stream = await startedStreaming({ streamKey: parts[2], channelName: parts[1] });
    }, 2000);
  } catch (error) {
    console.error(error);
  }
});

nms.on('donePublish', async (id, StreamPath, args) => {
  try {
    console.log('[NodeEvent on donePublish]', `id=${id} StreamPath=${StreamPath} args=${JSON.stringify(args)}`);
    const parts = StreamPath.split("/");
    const stream = await doneStreamingFunction({ streamKey: parts[2], channelName: parts[1] });
  } catch (error) {
    console.error(error);
  }
});

nms.on('prePlay', (id, StreamPath, args) => {
  console.log('[NodeEvent on prePlay]', `id=${id} StreamPath=${StreamPath} args=${JSON.stringify(args)}`);
  // let session = nms.getSession(id);
  // session.reject();
});

nms.on('postPlay', (id, StreamPath, args) => {
  console.log('[NodeEvent on postPlay]', `id=${id} StreamPath=${StreamPath} args=${JSON.stringify(args)}`);
});

nms.on('donePlay', (id, StreamPath, args) => {
  console.log('[NodeEvent on donePlay]', `id=${id} StreamPath=${StreamPath} args=${JSON.stringify(args)}`);
});


const doneStreamingFunction = async (filter) => {
  try {
    const t = await streamKey.findOne(filter);
    if (t && t.recordingInstance && t.recordingInstance.pid) {
        if (os.type() === 'Windows_NT') {
            const ffmpeg_exec = shelljs.exec(`taskkill /F /PID ${t.recordingInstance.pid}`);
            Logger.log(ffmpeg_exec);
        } else {
            const ffmpeg_exec = shelljs.exec(`kill ${t.recordingInstance.pid}`);
            Logger.log(ffmpeg_exec);
        }
        await streamKey.findByIdAndUpdate(t._id, { isStreaming: false });
    }

    
    if (t.pullStarted) {
      await rp.post(`${process.env.server_url}/api/relay/pull-all-relay`, {
        headers: {},
        json: true,
        body: {
          url: t.pullUrl,
          app: t.channelName,
          name: t.streamKey
        }
      })
    }
  } catch (error) {
    console.error(error);
  }
};

const startedStreaming = async (filter) => {
  try {
    const t = await streamKey.findOne(filter);

    if (!t) {
      console.log(filter);
      return;
    }

    if (t.isTranscoding) {
      t.transcodingConfig = streamController.restartTranscoding(t.transcodingConfig, 
        `${process.env.RTMP_PROTOCOL}://${process.env.server_host}:${process.env.RTMP_PORT}/${t.channelName}/${t.streamKey}`, 
        `${process.env.mediaroot}/${t.channelName}/${t._id}`);
    }

    if (t.pushUrls && t.pushUrls.length) {
      const tt = t.pushUrls.map((url) => {
        if (url && url.pid) {
          deleteByPID(url.pid);
        }
        return url.url;
      });
      await rp.post(`${process.env.server_url}/api/relay/push-all-relay`, {
        headers: {},
        json: true,
        body: {
          urls: tt,
          app: t.channelName,
          name: t.streamKey
        }
      })
    }

    if (t && t.recordingInstance && t.recordingInstance.pid) {
        const filename = `${moment().format("YYYY-MM-DD_HH-mm-ss")}.mp4`;

        if (os.type() === 'Windows_NT') {
            const ffmpeg_exec = shelljs.exec(`taskkill /F /PID ${t.recordingInstance.pid}`);
            Logger.log(ffmpeg_exec);
        } else {
            const ffmpeg_exec = shelljs.exec(`kill ${t.recordingInstance.pid}`);
            Logger.log(ffmpeg_exec);
        }
        t.folderName = t.folderName || '';
        const filteredName =  t.folderName.replace(/[^A-Za-z]/g, "_") || 'default';
        const recordingPath = `${process.env.RECORDING_PATH}/${t.channelName}/${t._id}/${filteredName || 'default'}/${filename}`;
        
        fs.mkdirSync(`${process.env.RECORDING_PATH}/${t.channelName}/${t._id}/${filteredName || 'default'}`, { recursive: true});
        const ffmpeg_exec = spawn(process.env.FFMPEG_PATH, ['-i', `${process.env.RTMP_PROTOCOL}://${process.env.server_host}:${process.env.RTMP_PORT}/${t.channelName}/${t._id}`, '-c', 'copy', recordingPath]);;
        ffmpeg_exec.on('error', (e) => {
            Logger.error(e);
        });

        ffmpeg_exec.stdout.on('data', (data) => {
            Logger.log(`FF output:${data}`);
        });

        ffmpeg_exec.stderr.on('data', (data) => {
            Logger.log(`FF output:${data}`);
        });

        ffmpeg_exec.on('close', (code) => {
            Logger.log('Ending recording');
        });
        console.log(recordingPath);
        if (recordingPath) {
            return await streamKey.findByIdAndUpdate(t._id, { recordingInstance: ffmpeg_exec, isStreaming: true, $addToSet: { recordingUrls: `/recordings/${t.channelName}/${t._id}/${filteredName || 'default'}/${filename}` } });
        }
    }
    return await streamKey.findByIdAndUpdate(t._id, { isStreaming: true });

  } catch (error) {
    console.error(error);
  }
};



const deleteByPID = (pid) => {
  if (os.type() === 'Windows_NT') {
      const ffmpeg_exec = shelljs.exec(`taskkill /F /PID ${pid}`);
      Logger.log(ffmpeg_exec);
  } else {
      const ffmpeg_exec = shelljs.exec(`kill ${pid}`);
      Logger.log(ffmpeg_exec);
  }
}