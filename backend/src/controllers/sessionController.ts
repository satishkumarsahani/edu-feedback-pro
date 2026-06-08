import { Request, Response } from 'express';
import prisma from '../prisma';

export const getSessions = async (req: Request, res: Response) => {
  try {
    const sessions = await prisma.feedbackSession.findMany({
      orderBy: { createdAt: 'desc' }
    });

    const totalStudents = await prisma.student.count({
      where: { isActive: true }
    });

    const formattedSessions = await Promise.all(sessions.map(async session => {
      const distinctStudentsList = await prisma.feedbackSubmission.groupBy({
        by: ['studentId'],
        where: { sessionId: session.id }
      });
      
      return {
        id: session.id,
        academicYear: session.academicYear,
        startDate: session.startDate,
        endDate: session.endDate,
        status: session.status,
        submissionsCount: distinctStudentsList.length,
        totalStudents
      };
    }));

    res.json(formattedSessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ message: 'Error fetching sessions' });
  }
};

export const createSession = async (req: Request, res: Response) => {
  try {
    const { academicYear, startDate, endDate } = req.body;

    // Close any currently OPEN sessions automatically to ensure only one is active
    await prisma.feedbackSession.updateMany({
      where: { status: 'OPEN' },
      data: { status: 'CLOSED' }
    });


    const newSession = await prisma.feedbackSession.create({
      data: {
        academicYear,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'OPEN'
      }
    });

    res.status(201).json(newSession);
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ message: 'Error creating session' });
  }
};

export const closeSession = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const updatedSession = await prisma.feedbackSession.update({
      where: { id: parseInt(id) },
      data: { status: 'CLOSED' }
    });

    res.json(updatedSession);
  } catch (error) {
    console.error('Error closing session:', error);
    res.status(500).json({ message: 'Error closing session' });
  }
};

export const deleteSession = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.feedbackSession.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Error deleting session:', error);
    res.status(500).json({ message: 'Error deleting session' });
  }
};

import ExcelJS from 'exceljs';

export const exportSessionReport = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const session = await prisma.feedbackSession.findUnique({
      where: { id: parseInt(id) }
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    const submissions = await prisma.feedbackSubmission.findMany({
      where: { sessionId: parseInt(id) },
      include: {
        student: true,
        teacher: true,
        responses: {
          include: { question: true }
        }
      }
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(`Session_${session.academicYear}`);

    worksheet.columns = [
      { header: 'Student Name', key: 'studentName', width: 20 },
      { header: 'Class', key: 'class', width: 15 },
      { header: 'Section', key: 'section', width: 15 },
      { header: 'Teacher Name', key: 'teacherName', width: 20 },
      { header: 'Average Rating', key: 'avgRating', width: 15 },
      { header: 'Best Thing', key: 'bestThing', width: 30 },
      { header: 'Improvements', key: 'improvements', width: 30 },
      { header: 'Additional', key: 'additional', width: 30 }
    ];

    submissions.forEach(sub => {
      const ratings = sub.responses.filter(r => r.rating !== null).map(r => r.rating as number);
      const avg = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 'N/A';
      
      worksheet.addRow({
        studentName: sub.student.name,
        class: sub.student.class,
        section: sub.student.section,
        teacherName: sub.teacher.name,
        avgRating: avg,
        bestThing: sub.bestThing || '',
        improvements: sub.improvements || '',
        additional: sub.additional || ''
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Session_Report_${session.academicYear.replace(/\\s+/g, '_')}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error exporting session report:', error);
    res.status(500).json({ message: 'Error exporting session report' });
  }
};
