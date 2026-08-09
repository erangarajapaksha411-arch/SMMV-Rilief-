const express = require('express');
const webpush = require('web-push');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// නිවැරදි කළ VAPID Keys
const publicVapidKey = 'BP0baLDBZkHyVfV8aCAQguTJad01jNF2Uz8-CTXuAGIX42OLuXMuGmeh77JjtAWQfgh7u9MjVNansfsJIX8u1Sg';
const privateVapidKey = 'chsoMTtYzhwH1kds5YPEOHBRw3WD0fjrvK3zjHGcGlo';

webpush.setVapidDetails('mailto:admin@smmv.edu', publicVapidKey, privateVapidKey);

// සියලුම ගුරුවරුන්ගේ Subscriptions ගබඩා කිරීම සඳහා object එකක්
const subscriptions = {};

app.post('/api/save-subscription', (req, res) => {
  const { teacherId, subscription } = req.body;
  if (!teacherId || !subscription) {
    return res.status(400).send('Invalid data');
  }
  subscriptions[teacherId] = subscription;
  console.log(`Saved subscription for teacher: ${teacherId}`);
  res.status(201).json({ success: true });
});

app.post('/api/send-notification', async (req, res) => {
  const { teacherId, title, body } = req.body;
  const subscription = subscriptions[teacherId];
  
  if (!subscription) {
    return res.status(404).json({ error: 'Subscription not found for this teacher' });
  }

  const payload = JSON.stringify({ 
    title: title || '⚡ New Relief Assigned!', 
    body: body || 'You have a new relief period.' 
  });

  try {
    await webpush.sendNotification(subscription, payload);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error sending push:', error);
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Push Server running on port ${PORT} 🚀`));
