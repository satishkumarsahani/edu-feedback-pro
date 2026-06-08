import { Request, Response } from 'express';
import prisma from '../prisma';

export const getAllocations = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    let whereClause: any = {};

    // Filter allocations to only those in the HOD's department
    if (user.role === 'HOD') {
      if (req.query.mine === 'true') {
        whereClause.teacherId = user.id;
      } else {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id }
        });
        if (dbUser && dbUser.departmentId) {
          whereClause.teacher = {
            departmentId: dbUser.departmentId
          };
        } else {
          return res.json([]);
        }
      }
    } else if (user.role === 'TEACHER') {
      whereClause.teacherId = user.id;
    }

    const allocations = await prisma.teacherSubject.findMany({
      where: whereClause,
      include: {
        teacher: { select: { name: true } },
        subject: { select: { name: true, code: true } }
      },
      orderBy: { id: 'desc' }
    });

    const formattedAllocations = allocations.map(a => ({
      id: a.id,
      teacherId: a.teacherId,
      teacher: a.teacher.name,
      subjectId: a.subjectId,
      subject: a.subject.name,
      course: a.class,
      section: a.section
    }));

    res.json(formattedAllocations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching allocations' });
  }
};

export const createAllocation = async (req: Request, res: Response) => {
  try {
    const { teacherId, subjectId, course, section } = req.body;
    
    // Check for existing allocation
    const existing = await prisma.teacherSubject.findUnique({
      where: {
        teacherId_subjectId_class_section: {
          teacherId: parseInt(teacherId),
          subjectId: parseInt(subjectId),
          class: course,
          section: section || 'Semester 1'
        }
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'This allocation already exists' });
    }

    const allocation = await prisma.teacherSubject.create({
      data: {
        teacherId: parseInt(teacherId),
        subjectId: parseInt(subjectId),
        class: course,
        section: section || 'Semester 1'
      }
    });

    res.status(201).json(allocation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating allocation' });
  }
};

export const updateAllocation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { teacherId, subjectId, course, section } = req.body;
    
    const allocation = await prisma.teacherSubject.update({
      where: { id: parseInt(id) },
      data: {
        teacherId: parseInt(teacherId),
        subjectId: parseInt(subjectId),
        class: course,
        section: section || 'Semester 1'
      }
    });

    res.json(allocation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating allocation' });
  }
};

export const deleteAllocation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.teacherSubject.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Allocation deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting allocation' });
  }
};
