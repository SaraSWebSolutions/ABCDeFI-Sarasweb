const { EventEmitter } = require('events');
const adminEvents = new EventEmitter();
adminEvents.setMaxListeners(100);
module.exports = { adminEvents };
