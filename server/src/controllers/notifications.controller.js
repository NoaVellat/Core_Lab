import Notification from '../models/Notification.js';

export async function listNotifications(req, res) {
  const notifications = await Notification.find({ user: req.user.id })
    .sort({ createdAt: -1 });
  return res.json(notifications);
}

export async function markRead(req, res) {
  const notification = await Notification.findById(req.params.id);
  if (!notification) return res.status(404).json({ message: 'Notification non trouvée' });
  if (notification.user.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  notification.read = true;
  await notification.save();
  return res.json(notification);
}
