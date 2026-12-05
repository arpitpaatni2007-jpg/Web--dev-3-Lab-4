// Event driven part using Node.js EventEmitter
const EventEmitter = require('events');

const appEvents = new EventEmitter();

// listeners - they run whenever the event is emitted somewhere in the app
appEvents.on('userRegistered', (user) => {
  console.log('[event] New user registered:', user.username);
});

appEvents.on('userLoggedIn', (user) => {
  console.log('[event] User logged in:', user.username);
});

appEvents.on('noteCreated', (note) => {
  console.log('[event] Note created:', note.title);
});

appEvents.on('noteDeleted', (noteId) => {
  console.log('[event] Note deleted:', noteId);
});

module.exports = appEvents;
