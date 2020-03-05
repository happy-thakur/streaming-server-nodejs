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

streamController.startRecord = async (req, res) => {
    try {
        assert(req.params.streamId, 'streamId is required');
        const t = await streamKey.findOne({
            _id: req.params.streamId,
        });
        t.folderName = t.folderName || '';
        const filename = `${moment().format("YYYY-MM-DD_HH-mm-ss")}.mp4`;
        const filteredName =  t.folderName.replace(/[^A-Za-z]/g, "_") || 'default';
        const recordingPath = `${process.env.RECORDING_PATH}/${t.channelName}/${t.streamKey}/${filteredName || 'default'}/${filename}`;
        
        fs.mkdirSync(`${process.env.RECORDING_PATH}/${t.channelName}/${t.streamKey}/${filteredName || 'default'}`, { recursive: true});
        const ffmpeg_exec = spawn(process.env.FFMPEG_PATH, ['-i', `${process.env.RTMP_PROTOCOL}://${process.env.server_host}:${process.env.RTMP_PORT}/${t.channelName}/${t.streamKey}`, '-c', 'copy', recordingPath]);;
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
            await streamKey.findByIdAndUpdate(req.params.streamId, { recordingInstance: ffmpeg_exec, $addToSet: { recordingUrls: `/recordings/${t.channelName}/${t.streamKey}/${filteredName || 'default'}/${filename}` } });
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


const deleteByPID = (pid) => {
    if (os.type() === 'Windows_NT') {
        const ffmpeg_exec = shelljs.exec(`taskkill /F /PID ${pid}`);
        Logger.log(ffmpeg_exec);
    } else {
        const ffmpeg_exec = shelljs.exec(`kill ${pid}`);
        Logger.log(ffmpeg_exec);
    }
}

module.exports = streamController;