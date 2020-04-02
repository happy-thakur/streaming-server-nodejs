const config = {
    logType: 1,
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
        {
          app: 'live',
          ac: "aac",
          mp4: true,
          mp4Flags: '[movflags=faststart]'
        },
        {
          app: 'live',
          vc: "copy",
          vcParam: [],
          ac: "aac",
          acParam: ['-ab', '64k', '-ac', '1', '-ar', '44100'],
          rtmp:true,
          rtmpApp:'live2',
          hls: true,
          hlsFlags: '[hls_time=2:hls_list_size=3:hls_flags=delete_segments]',
          dash: true,
          dashFlags: '[f=dash:window_size=3:extra_window_size=5]'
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
  
        }
      ]
    }
  };

  module.exports = config;
  