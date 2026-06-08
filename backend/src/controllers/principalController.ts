import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma';
import bcrypt from 'bcrypt';

// Dashboard Overview
export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const totalStudents = await prisma.student.count();
    const totalTeachers = await prisma.user.count({ where: { role: 'TEACHER' } });
    const totalDepartments = await prisma.department.count();
    const activeSession = await prisma.feedbackSession.findFirst({ where: { status: 'OPEN' } });
    const activeSessionId = activeSession ? activeSession.id : -1;

    const feedbackByStudents = await prisma.feedbackSubmission.groupBy({
      by: ['studentId'],
      where: activeSessionId !== -1 ? { sessionId: activeSessionId } : { sessionId: -1 }
    });
    const totalFeedback = feedbackByStudents.length;

    // Calculate department rankings
    const departments = await prisma.department.findMany({
      include: {
        hod: true,
        teachers: {
          select: { id: true }
        }
      }
    });

    const departmentRankings = [];
    for (const dept of departments) {
      const teacherIds = dept.teachers.map(t => t.id);
      
      let avgScore = 0;
      let totalResponses = 0;
      
      if (teacherIds.length > 0 && activeSessionId !== -1) {
        const agg = await prisma.feedbackResponse.aggregate({
          where: { submission: { teacherId: { in: teacherIds }, sessionId: activeSessionId } },
          _avg: { rating: true }
        });
        const count = await prisma.feedbackSubmission.count({
          where: { teacherId: { in: teacherIds }, sessionId: activeSessionId }
        });
        avgScore = agg._avg.rating || 0;
        totalResponses = count;
      }

      departmentRankings.push({
        id: dept.id,
        name: dept.name,
        hodName: dept.hod?.name || 'Unassigned',
        score: avgScore.toFixed(1),
        totalResponses
      });
    }

    // Sort descending by score
    departmentRankings.sort((a, b) => parseFloat(b.score) - parseFloat(a.score));

    const totalSubjects = await prisma.subject.count();

    // Calculate school performance trends over time (by session)
    const sessions = await prisma.feedbackSession.findMany({
      orderBy: { startDate: 'asc' },
      take: 6 // Last 6 sessions
    });

    const performanceTrends = [];
    for (const s of sessions) {
      const agg = await prisma.feedbackResponse.aggregate({
        where: { submission: { sessionId: s.id }, question: { type: 'RATING' } },
        _avg: { rating: true }
      });
      
      const monthName = s.startDate.toLocaleString('default', { month: 'short' });
      performanceTrends.push({
        month: `${monthName} '${s.startDate.getFullYear().toString().substring(2)}`,
        score: parseFloat((agg._avg.rating || 0).toFixed(1))
      });
    }

    res.json({
      status: 'success',
      data: {
        totalStudents,
        totalTeachers,
        totalDepartments,
        totalFeedback,
        totalSubjects,
        departmentRankings,
        performanceTrends
      }
    });
  } catch (error) {
    next(error);
  }
};

// Teacher Management
export const addTeacher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, departmentId } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const teacher = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'TEACHER',
        departmentId
      }
    });

    res.status(201).json({ status: 'success', data: { id: teacher.id, name: teacher.name } });
  } catch (error) {
    next(error);
  }
};

export const getTeachers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const teachers = await prisma.user.findMany({
      where: { role: 'TEACHER' },
      select: { id: true, name: true, email: true, department: true }
    });
    res.json({ status: 'success', data: teachers });
  } catch (error) {
    next(error);
  }
};

// Student Management
export const addStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, rollNumber, dob, studentClass, section } = req.body;
    
    const student = await prisma.student.create({
      data: {
        name,
        rollNumber,
        dob: new Date(dob),
        class: studentClass,
        section
      }
    });

    res.status(201).json({ status: 'success', data: student });
  } catch (error) {
    next(error);
  }
};

export const getStudents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const students = await prisma.student.findMany();
    res.json({ status: 'success', data: students });
  } catch (error) {
    next(error);
  }
};

export const getSuggestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const activeSession = await prisma.feedbackSession.findFirst({ where: { status: 'OPEN' } });
    const activeSessionId = activeSession ? activeSession.id : -1;

    const submissions = await prisma.feedbackSubmission.findMany({
      where: activeSessionId !== -1 ? { sessionId: activeSessionId } : undefined,
      select: {
        id: true,
        bestThing: true,
        improvements: true,
        additional: true,
        createdAt: true,
        teacher: {
          select: { name: true }
        },
        student: {
          select: { name: true, class: true, section: true }
        },
        responses: {
          where: { question: { type: 'TEXT' } },
          select: { textValue: true, question: { select: { text: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const suggestions = submissions.map(sub => ({
      ...sub,
      bestThing: sub.bestThing && sub.bestThing.trim().length > 15 ? sub.bestThing : null,
      improvements: sub.improvements && sub.improvements.trim().length > 15 ? sub.improvements : null,
      additional: sub.additional && sub.additional.trim().length > 15 ? sub.additional : null,
      customTextResponses: sub.responses.filter(r => r.textValue && r.textValue.trim().length > 15).map(r => ({ question: r.question.text, answer: r.textValue }))
    })).filter(sub => sub.bestThing || sub.improvements || sub.additional || (sub.customTextResponses && sub.customTextResponses.length > 0));

    res.json({ status: 'success', data: suggestions });
  } catch (error) {
    next(error);
  }
};
