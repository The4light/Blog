// backend/jobs/publishScheduled.js
const cron = require('node-cron');
const Post = require('../models/Post');

function startScheduledPublishing() {
  // Run every minute
  const job = cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const result = await Post.updateMany(
        {
          status: 'draft',
          scheduledAt: { $exists: true, $ne: null, $lte: now }
        },
        {
          $set: { status: 'published', scheduledAt: null }
        }
      );

      if (result.modifiedCount > 0) {
        console.log(`✅ Auto-published ${result.modifiedCount} scheduled post(s)`);
      }
    } catch (err) {
      console.error('❌ Cron job error (publishScheduled):', err.message);
    }
  });

  console.log('🕒 Scheduled publishing job started (runs every minute)');
  return job; // optional: for testing or graceful shutdown
}

module.exports = startScheduledPublishing;