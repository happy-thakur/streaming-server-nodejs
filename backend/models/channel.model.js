var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var ChannelSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  creatorEmail: {
    type: String
  },
  description: {
    type: String
  },
  status: {
    type: Boolean,
    required: true,
    default: true
  },
  creatorId: {
    type: String
  },
  lastUsed: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('channel', ChannelSchema);
