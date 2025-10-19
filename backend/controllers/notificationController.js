import Notification from '../models/Notification.js'

export const createNotification = async (recipientId, senderId, promptId, type, message) => {
  try {
    if (recipientId.toString() === senderId.toString()) return // Don't notify self
    
    const notification = new Notification({
      recipient: recipientId,
      sender: senderId,
      prompt: promptId,
      type,
      message
    })
    await notification.save()
  } catch (error) {
    console.error('Error creating notification:', error)
  }
}

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .populate('sender', 'username')
      .populate('prompt', 'title')
      .sort({ createdAt: -1 })
      .limit(50)
    
    res.json(notifications)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
}

export const markAsRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true })
    res.json({ message: 'Notification marked as read' })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
}

export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id },
      { read: true }
    )
    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
}