const assert = require('assert');
const Logger = require('../streaming/node_core_logger');
const channel = require("../models/channel.model");
const streamKey = require("../models/streamKey.model");
const moment = require("moment");
const streamController = {};
const shelljs = require("shelljs")
const { spawn } = require('child_process');
const os = require("os");
const fs = require('fs');

streamController.addNewStream = async (req, res) => {
    try {
        assert(req.params.channelId, 'channelId is required');
        const channelDoc = await channel.findById(req.params.channelId);
        const t = await streamKey.create({
            name: req.body.name,
            streamKey: req.body.streamKey,
            channelId: req.params.channelId,
            channelName: channelDoc.name,
            description: req.body.description,
            status: req.body.status,
            lastUsed: moment().format("DD-MM-YYYY HH:mm:ss"),
            creatorEmail: req.user.username,
        });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({success: false, msg: error});
    }
}

streamController.listStreams = async (req, res) => {
    try {
        assert(req.params.channelId, 'channelId is required');
        const t = await streamKey.find({
            channelId: req.params.channelId,
        });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.getOneStream = async (req, res) => {
    try {
        assert(req.params.streamId, 'streamId is required');
        const t = await streamKey.findOne({
            _id: req.params.streamId,
        });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.removePush = async (req, res) => {
    try {
        const t = await streamKey.findOne({
            channelName: req.body.app,
            streamKey: req.body.name
        });
        t.pushUrls = t.pushUrls || [];
        let pushObj;
        t.pushUrls = t.pushUrls.filter((ele) => {
            if (ele && ele.url === req.body.url) {
                pushObj = ele;
                return false;
            }
            return true;
        })
        if (pushObj && pushObj.pid) {
            deleteByPID(pushObj.pid);
            t.markModified("pushUrls");
            await t.save();
            res.json({ success: true, data: t});
        } else {
            res.json({ success: false, data: "No data to delete"});
        }
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.removePull = async (req, res) => {
    try {
        const t = await streamKey.findOne({
            channelName: req.body.app,
            streamKey: req.body.name
        });
        if (t.pullUrl && t.pullUrl.pid) {
            deleteByPID(t.pullUrl.pid);
            t.pullUrl = null;
            t.pullStarted = false;
            t.markModified("pullUrl");
            await t.save();
            res.json({ success: true, data: t});
        } else {
            res.json({ success: false, data: "No data to delete"});
        }
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

const temp = [
    {
        frame: "240p30",
        width: 426,
        height: 240
    },
    {
        frame: "360p30",
        width: 640,
        height: 360
    },
    {
        frame: "480p30",
        width: 855,
        height: 480
    },
    {
        frame: "720p30",
        width: 1280,
        height: 720
    },
    {
        frame: "720p60",
        width: 1280,
        height: 720
    },
    {
        frame: "1080p30",
        width: 1920,
        height: 1080
    },
    {
        frame: "1080p60",
        width: 1920,
        height: 1080
    },
]

streamController.startRecord = async (req, res) => {
    try {
        assert(req.params.streamId, 'streamId is required');
        const t = await streamKey.findOne({
            _id: req.params.streamId,
        });

        t.folderName = t.folderName || '';
        const filename = `${moment().format("YYYY-MM-DD_HH-mm-ss")}.mp4`;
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
        if (recordingPath) {
            await streamKey.findByIdAndUpdate(req.params.streamId, { recordingInstance: ffmpeg_exec, $addToSet: { recordingUrls: `/recordings/${t.channelName}/${t._id}/${filteredName || 'default'}/${filename}` } });
            res.json({ success: true, data: t});
        } else  {
            res.json({ success: false, msg: 'Recording path error.' });   
        }
    } catch (error) {
        res.json({ success: false, msg: (error && error.message) || error });
    }
}

streamController.stopRecord = async (req, res) => {
    try {
        assert(req.params.streamId, 'streamId is required');
        const t = await streamKey.findOne({
            _id: req.params.streamId,
        });
        if (t && t.recordingInstance && t.recordingInstance.pid) {
            if (os.type() === 'Windows_NT') {
                const ffmpeg_exec = shelljs.exec(`taskkill /F /PID ${t.recordingInstance.pid}`);
                Logger.log(ffmpeg_exec);
            } else {
                const ffmpeg_exec = shelljs.exec(`kill ${t.recordingInstance.pid}`);
                Logger.log(ffmpeg_exec);
            }
            await streamKey.findByIdAndUpdate(req.params.streamId, { recordingInstance: null });
        } else {
            await streamKey.findByIdAndUpdate(req.params.streamId, { recordingInstance: null });
        }
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.deleteRecord = async (req, res) => {
    try {
        const t = await streamKey.findOne({
            _id: req.params.streamId,
        });
        t.recordingUrls = t.recordingUrls || [];
        if (req.body.url) {
            shelljs.rm(`${process.env.RECORDING_PATH}${req.body.url.substr(11)}`);
            console.log(`${process.env.RECORDING_PATH}${req.body.url.substr(11)}`);
            t.recordingUrls = t.recordingUrls.filter((ele) => (ele !== req.body.url));
            await streamKey.findByIdAndUpdate(req.params.streamId, { recordingUrls: t.recordingUrls });
        }
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.updateStream = async (req, res) => {
    try {
        assert(req.params.channelId, 'channelId is required');
        assert(req.params.streamId, 'streamId is required');
        const reqBody = req.body;
        delete reqBody.channelId;
        delete reqBody.channelName;
        delete reqBody.streamKey;
        const t = await streamKey.findByIdAndUpdate(req.params.streamId, {$set : reqBody});
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.deleteStream = async (req, res) => {
    try {
        assert(req.params.channelId, 'channelId is required');
        assert(req.params.streamId, 'streamId is required');
        const t = await streamKey.findByIdAndRemove(req.params.streamId);
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.createTranscoding = async (req, res) => {
    try {
        assert(req.params.streamId, 'streamId is required');
        const streamData = await streamKey.findById(req.params.streamId);
        const t2 = startTranscoading(req.body, 
            `${process.env.RTMP_PROTOCOL}://${process.env.server_host}:${process.env.RTMP_PORT}/${streamData.channelName}/${streamData.streamKey}`, 
            `${process.env.mediaroot}/${streamData.channelName}/${streamData._id}`);

        const t = await streamKey.findByIdAndUpdate(req.params.streamId, { isTranscoding: true, transcodingConfig: t2 });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

streamController.stopTranscoding = async (req, res) => {
    try {
        assert(req.params.streamId, 'streamId is required');
        const t = await streamKey.findByIdAndUpdate(req.params.streamId, { isTranscoding: false });
        if (t && t.transcodingConfig) {
            t.transcodingConfig.forEach((ele) => {
                if (ele && ele.pid) {
                    deleteByPID(ele.pid);
                }
            });
        }
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

const deleteByPID = (pid) => {
    if (os.type() === 'Windows_NT') {
        const ffmpeg_exec = shelljs.exec(`taskkill /F /PID ${pid}`);
        Logger.log(ffmpeg_exec);
    } else {
        const ffmpeg_exec = shelljs.exec(`kill ${pid}`);
        Logger.log(ffmpeg_exec);
    }
}

streamController.restartTranscoding = (transcodingData, sourcePath, destFolder) => {
    try {
        transcodingData.forEach((ele) => {
            if (ele && ele.pid) {
                deleteByPID(ele.pid);
            }
        })
        return startTranscoading(transcodingData, sourcePath, destFolder);
    } catch (error) {
        throw error;
    }
}

const startTranscoading = (transcodingData, sourcePath, destFolder) => {
    try {
        transcodingData = transcodingData || [];

        let mainManifest = `#EXTM3U
#EXT-X-VERSION:3`;
        const allResult = transcodingData.map(ele => {
            if (!(ele && ele.isChecked)) {
                return ele;
            }
            fs.mkdirSync(`${destFolder}/trans/${ele.frame}`, { recursive: true });

            const args = [
                '-hide_banner', 
                '-i', 
                sourcePath, 
                `-vf`, 
                `scale=w=${ele.width}:h=${ele.height}:force_original_aspect_ratio=decrease`,
                '-c:a',
                'aac',
                '-ar',
                '48000',
                '-b:v', 
                '400k',
                '-maxrate',
                '600k',
                '-bufsize',
                '800k',
                '-b:a',
                '64k',
                '-hls_time',
                '2',
                '-hls_list_size',
                '3',
                '-hls_flags',
                'delete_segments',
                `${destFolder}/trans/${ele.frame}/index.m3u8`];
            // ffmpeg -hide_banner -i rtmp://127.0.0.1:1931/live7/92ad5fb7-aa43-4b26-8747-992074c16abb ^
            // -vf scale=w=426:h=240:force_original_aspect_ratio=decrease -c:a aac -ar 48000 ^
            // -b:v 400k -maxrate 600k -bufsize 800k -b:a 64k -hls_time 2 -hls_list_size 3 -hls_flags delete_segments ./media/index.m3u8
            mainManifest = `${mainManifest}${getDataForMainManifest(ele.frame)}`;
            const ffmpeg_exec = spawn(process.env.FFMPEG_PATH, args);
            ffmpeg_exec.on('error', (e) => {
                Logger.error(e);
            });
            ele.pid = ffmpeg_exec.pid;
            ffmpeg_exec.stdout.on('data', (data) => {
                // Logger.log(`${ele.frame} output:${data}`);
            });

            ffmpeg_exec.stderr.on('data', (data) => {
                // Logger.log(`${ele.frame} output:${data}`);
            });

            ffmpeg_exec.on('close', (code) => {
                Logger.log('Ending recording');
            });
            return ele
        });
        fs.writeFileSync(`${destFolder}/trans/index.m3u8`, mainManifest);
        return allResult;
    } catch (error) {
        throw error;
    }
};

const getDataForMainManifest = (frame) => {
    switch (frame) {
        case "240p30":
            return `
#EXT-X-STREAM-INF:BANDWIDTH=400000,RESOLUTION=426x240
240p30/index.m3u8`;
        case "360p30":
            return `
#EXT-X-STREAM-INF:BANDWIDTH=700000,RESOLUTION=640x360
360p30/index.m3u8`;
        case "480p30":
            return `
#EXT-X-STREAM-INF:BANDWIDTH=1250000,RESOLUTION=842x480
480p30/index.m3u8`;
        case "720p30":
            return `
#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=1280x720
720p30/index.m3u8`;
        case "720p60":
            return `
#EXT-X-STREAM-INF:BANDWIDTH=3500000,RESOLUTION=1280x720
720p60/index.m3u8`;
        case "1080p30":
            return `        
#EXT-X-STREAM-INF:BANDWIDTH=4500000,RESOLUTION=1920x1080
1080p30/index.m3u8`;
        case "1080p60":
            return `        
#EXT-X-STREAM-INF:BANDWIDTH=5800000,RESOLUTION=1920x1080
1080p60/index.m3u8`;
        default:
            return '';
    }
}

module.exports = streamController;