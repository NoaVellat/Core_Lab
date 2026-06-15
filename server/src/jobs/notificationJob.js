import cron from 'node-cron';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Notification from '../models/Notification.js';

export function startNotificationJob() {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000);

      const lessons = await Lesson.find({
        availableAt: { $gte: twoMinutesAgo, $lte: now },
      }).populate('course');

      for (const lesson of lessons) {
        const course = await Course.findById(lesson.course._id);
        if (!course) continue;

        for (const studentId of course.enrolledStudents) {
          const exists = await Notification.findOne({
            user: studentId,
            lessonId: lesson._id,
          });
          if (exists) continue;

          await Notification.create({
            user: studentId,
            message: `La leçon "${lesson.title}" est maintenant disponible dans le cours "${course.title}"`,
            lessonId: lesson._id,
          });
        }
      }
    } catch (err) {
      console.error('Notification job error:', err);
    }
  });
  console.log('Notification cron job started');
}
