import { Request, Response } from 'express';
import prisma from '../prisma';

export const getPendingFeedbackTeachers = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.id;

    // Fetch the logged in student
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check for an active FeedbackSession
    const activeSession = await prisma.feedbackSession.findFirst({
      where: { status: 'OPEN' }
    });

    if (!activeSession) {
      return res.json({ sessionActive: false, assignedTeachers: [] });
    }

    // Find all teachers assigned to this student's class and section
    const assignedTeacherSubjects = await prisma.teacherSubject.findMany({
      where: {
        class: student.class,
        section: student.section,
        // Optional: filter by department if necessary
      },
      include: {
        teacher: true,
        subject: true
      }
    });

    // Find all submissions already made by this student in the current session
    const existingSubmissions = await prisma.feedbackSubmission.findMany({
      where: {
        sessionId: activeSession.id,
        studentId: student.id
      },
      select: {
        teacherId: true
      }
    });

    const submittedTeacherIds = new Set(existingSubmissions.map(sub => sub.teacherId));

    // Map all teachers and add completed flag
    const allTeachers = assignedTeacherSubjects.map(ts => ({
      id: ts.teacherId, // Using teacherId as the ID since we review teachers
      name: ts.teacher.name,
      subject: ts.subject.name,
      completed: submittedTeacherIds.has(ts.teacherId)
    }));

    // To prevent duplicate teachers if they teach multiple subjects to the same class
    // We can group them or just keep unique teachers based on teacherId
    const uniqueTeachersMap = new Map();
    for (const t of allTeachers) {
      if (!uniqueTeachersMap.has(t.id)) {
        uniqueTeachersMap.set(t.id, t);
      }
    }
    const uniqueTeachers = Array.from(uniqueTeachersMap.values());

    res.json({
      sessionActive: true,
      assignedTeachers: uniqueTeachers
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching pending teachers' });
  }
};

export const getQuestions = async (req: Request, res: Response) => {
  try {
    let questions = await prisma.feedbackQuestion.findMany({
      where: { category: 'TEACHER' },
      orderBy: { order: 'asc' }
    });

    if (questions.length === 0) {
      // Seed default questions
      const defaultQuestions = [
        "Teacher explains concepts clearly.",
        "Teacher comes on time.",
        "Teacher communicates effectively.",
        "Teacher treats students respectfully.",
        "Overall teaching quality."
      ];

      for (let i = 0; i < defaultQuestions.length; i++) {
        await prisma.feedbackQuestion.create({
          data: {
            text: defaultQuestions[i],
            order: i
          }
        });
      }
      
      questions = await prisma.feedbackQuestion.findMany({
        where: { category: 'TEACHER' },
        orderBy: { order: 'asc' }
      });
    }

    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching questions' });
  }
};

export const submitFeedback = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.id;
    const { teacherRatings } = req.body; 
    // Format: { [teacherId: number]: { ratings: { [questionId: number]: number }, comments?: string } }

    const activeSession = await prisma.feedbackSession.findFirst({
      where: { status: 'OPEN' }
    });

    if (!activeSession) {
      return res.status(400).json({ message: 'No active feedback session found' });
    }

    for (const [tIdStr, data] of Object.entries(teacherRatings)) {
      const teacherId = parseInt(tIdStr);
      const typedData = data as { responses: Record<number, string | number>, comments?: string };

      // Prevent duplicate submissions
      const existing = await prisma.feedbackSubmission.findUnique({
        where: {
          sessionId_studentId_teacherId: {
            sessionId: activeSession.id,
            studentId,
            teacherId
          }
        }
      });

      if (!existing) {
        // Create Submission
        const submission = await prisma.feedbackSubmission.create({
          data: {
            sessionId: activeSession.id,
            studentId,
            teacherId,
            additional: typedData.comments
          }
        });

        // Create Responses
        const responseData = Object.entries(typedData.responses || {}).map(([qIdStr, value]) => {
          const qId = parseInt(qIdStr);
          if (typeof value === 'string') {
            return {
              submissionId: submission.id,
              questionId: qId,
              textValue: value
            };
          } else {
            return {
              submissionId: submission.id,
              questionId: qId,
              rating: Number(value)
            };
          }
        });

        if (responseData.length > 0) {
          await prisma.feedbackResponse.createMany({
            data: responseData
          });
        }
      }
    }

    res.status(200).json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting feedback' });
  }
};
export const getEventStatus = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.id;

    const activeSession = await prisma.feedbackSession.findFirst({
      where: { status: 'OPEN' }
    });

    if (!activeSession) {
      return res.json({ sessionActive: false, completed: false });
    }

    const existingSubmission = await prisma.eventFeedbackSubmission.findUnique({
      where: {
        sessionId_studentId: {
          sessionId: activeSession.id,
          studentId
        }
      }
    });

    res.json({
      sessionActive: true,
      completed: !!existingSubmission
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching event status' });
  }
};

export const getEventQuestions = async (req: Request, res: Response) => {
  try {
    const questions = await prisma.feedbackQuestion.findMany({
      where: { category: 'EVENT' },
      orderBy: { order: 'asc' }
    });
    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching event questions' });
  }
};

export const submitEventFeedback = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.id;
    const { responses } = req.body; 

    const activeSession = await prisma.feedbackSession.findFirst({
      where: { status: 'OPEN' }
    });

    if (!activeSession) {
      return res.status(400).json({ message: 'No active feedback session found' });
    }

    // Prevent duplicate submissions
    const existing = await prisma.eventFeedbackSubmission.findUnique({
      where: {
        sessionId_studentId: {
          sessionId: activeSession.id,
          studentId
        }
      }
    });

    if (existing) {
       return res.status(400).json({ message: 'Event feedback already submitted for this session.' });
    }

    const submission = await prisma.eventFeedbackSubmission.create({
      data: {
        sessionId: activeSession.id,
        studentId
      }
    });

    const responseData = Object.entries(responses || {}).map(([qIdStr, value]) => {
      const qId = parseInt(qIdStr);
      if (typeof value === 'string') {
        return {
          submissionId: submission.id,
          questionId: qId,
          textValue: value
        };
      } else {
        return {
          submissionId: submission.id,
          questionId: qId,
          rating: Number(value)
        };
      }
    });

    if (responseData.length > 0) {
      await prisma.eventFeedbackResponse.createMany({
        data: responseData
      });
    }

    res.status(200).json({ message: 'Event feedback submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting event feedback' });
  }
};

