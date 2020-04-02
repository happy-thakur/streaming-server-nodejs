var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var StreamKeySchema = new Schema({
  name: {
    type: String,
    required: true
  },
  streamKey: {
    type: String,
    required: true
  },
  creatorEmail: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  status: {
    type: Boolean,
    required: true,
    default: true
  },
  isTranscoding: {
    type: Boolean,
    required: true,
    default: false
  },
  transcodingConfig: {
    type: Schema.Types.Mixed
  },
  isStreaming: {
    type: Boolean,
    required: true,
    default: false
  },
  channelId: {
    type: String,
    required: true
  },
  channelName: {
    type: String,
    required: true
  },
  folderName: {
    type: String,
    default: 'default',
    required: true
  },
  pullStarted: {
    type: Boolean
  },
  pushUrls: {
    type: Array,
    required: true,
    default: []
  },
  recordingUrls: {
    type: Array,
    required: true,
    default: []
  },
  pullUrl: {
    type: Schema.Types.Mixed
  },
  recordingInstance: {
    type: Schema.Types.Mixed
  },
  lastUsed: {
    type: String
  },
  marqueText: {
    type: String
  },
  background: {
    type: String
  },
  logo: {
    type: String
  },
  logoAlign: {
    type: String
  },
  color: {
    type: String
  },
  thumbnail: {
    type: String
  },
  showLogo: {
    type: Boolean
  },
  showThumbnail: {
    type: Boolean
  },
  logo: {
    type: String
  },

}, { timestamps: true });

module.exports = mongoose.model('streamKey', StreamKeySchema);
