import { Request, Response } from 'express';
import prisma from '../prisma';

export const getSubjects = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    let whereClause: any = {};

    if (user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { headedDepartment: true }
      });
      const targetDeptId = dbUser?.headedDepartment?.id || dbUser?.departmentId;
      if (targetDeptId) {
        whereClause.departmentId = targetDeptId;
      } else {
        return res.json([]); 
      }
    }

    const subjects = await prisma.subject.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });
    res.json(subjects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching subjects' });
  }
};

export const createSubject = async (req: Request, res: Response) => {
  try {
    const { name, code } = req.body;
    const user = (req as any).user;
    
    let targetDeptId = null;
    if (user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { headedDepartment: true }
      });
      targetDeptId = dbUser?.headedDepartment?.id || dbUser?.departmentId || null;
    }
    
    // Check if subject code already exists
    const existing = await prisma.subject.findUnique({
      where: { code }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Subject with this code already exists' });
    }

    const subject = await prisma.subject.create({
      data: {
        name,
        code,
        departmentId: targetDeptId
      }
    });
    res.status(201).json(subject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating subject' });
  }
};

export const updateSubject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, code } = req.body;
    
    // Check for duplicate code if code is changed
    const existing = await prisma.subject.findFirst({
      where: { 
        code,
        NOT: { id: parseInt(id) }
      }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Another subject with this code already exists' });
    }

    const subject = await prisma.subject.update({
      where: { id: parseInt(id) },
      data: {
        name,
        code
      }
    });
    
    res.json(subject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating subject' });
  }
};

export const deleteSubject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    await prisma.subject.delete({
      where: { id: parseInt(id) }
    });
    
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting subject. It might be assigned to teachers.' });
  }
};
