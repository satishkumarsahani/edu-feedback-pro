import { Request, Response } from 'express';
import prisma from '../prisma';

export const getTeacherAnalytics = async (req: Request, res: Response) => {
  try {
    const teacherId = (req as any).user.id;

    const activeSession = await prisma.feedbackSession.findFirst({ where: { status: 'OPEN' } });
    const activeSessionId = activeSession ? activeSession.id : -1;

    // 1. Get total feedback count for this teacher
    const distinctStudents = await prisma.feedbackSubmission.groupBy({
      by: ['studentId'],
      where: activeSessionId !== -1 ? { teacherId, sessionId: activeSessionId } : { teacherId, sessionId: -1 }
    });
    const feedbackCount = distinctStudents.length;

    // 2. Get active students assigned to this teacher
    const teacherSubjects = await prisma.teacherSubject.findMany({
      where: { teacherId },
      include: { subject: true }
    });
    
    // Total students across all classes taught
    let totalStudents = 0;
    const classSectionSet = new Set<string>();
    
    for (const ts of teacherSubjects) {
      const key = `${ts.class}-${ts.section}`;
      if (!classSectionSet.has(key)) {
        classSectionSet.add(key);
        const studentsInClass = await prisma.student.count({
          where: { class: ts.class, section: ts.section, isActive: true }
        });
        totalStudents += studentsInClass;
      }
    }

    // 3. Get all responses to calculate average rating and radar chart data
    const allResponses = await prisma.feedbackResponse.findMany({
      where: {
        submission: activeSessionId !== -1 ? { teacherId, sessionId: activeSessionId } : { teacherId, sessionId: -1 },
        question: { type: 'RATING' }
      },
      include: {
        question: true
      }
    });

    let totalRating = 0;
    let validRatingsCount = 0;
    
    // For Radar Chart
    const questionScores: Record<string, { total: number; count: number; name: string }> = {};

    for (const resp of allResponses) {
      if (resp.rating !== null && resp.rating !== undefined) {
        totalRating += resp.rating;
        validRatingsCount++;

        const qId = resp.questionId.toString();
        if (!questionScores[qId]) {
          questionScores[qId] = { total: 0, count: 0, name: resp.question.text };
        }
        questionScores[qId].total += resp.rating;
        questionScores[qId].count += 1;
      }
    }

    const avgRating = validRatingsCount > 0 ? (totalRating / validRatingsCount).toFixed(2) : '0.00';

    // Prepare Radar Data (Top 5 questions, or generic mapping)
    const radarData = Object.values(questionScores)
      .map(q => ({
        subject: q.name.length > 20 ? q.name.substring(0, 20) + '...' : q.name,
        A: parseFloat((q.total / q.count).toFixed(2)),
        fullMark: 5
      }))
      .slice(0, 5); // Take up to 5 for the radar chart

    // 4. Stream and Semester Scoreboard
    const scoreboard = [];
    for (const ts of teacherSubjects) {
      const submissions = await prisma.feedbackSubmission.findMany({
        where: activeSessionId !== -1 ? {
          teacherId,
          sessionId: activeSessionId,
          student: {
            class: ts.class,
            section: ts.section
          }
        } : {
          teacherId,
          sessionId: -1,
          student: {
            class: ts.class,
            section: ts.section
          }
        },
        include: {
          responses: {
            where: { question: { type: 'RATING' } }
          }
        }
      });

      const numFeedbacks = submissions.length;
      let sumRating = 0;
      let countRating = 0;

      submissions.forEach(sub => {
        sub.responses.forEach(resp => {
          if (resp.rating !== null) {
            sumRating += resp.rating;
            countRating++;
          }
        });
      });

      const avgClassRating = countRating > 0 ? (sumRating / countRating).toFixed(2) : 'N/A';
      
      scoreboard.push({
        id: ts.id,
        streamName: ts.class,
        semester: ts.section,
        feedbacks: `${numFeedbacks} reviews`,
        score: avgClassRating,
        status: numFeedbacks > 0 ? 'Active' : 'No Data'
      });
    }

    res.json({
      feedbackCount,
      avgRating,
      totalStudents,
      radarData,
      scoreboard
    });

  } catch (error) {
    console.error('Error fetching teacher analytics:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
};
