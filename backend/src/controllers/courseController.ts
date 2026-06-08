import { Request, Response } from 'express';
import prisma from '../prisma';

export const getCourses = async (req: Request, res: Response) => {
  try {
    const courses = await prisma.course.findMany();
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching courses' });
  }
};

export const createCourse = async (req: Request, res: Response) => {
  try {
    const { name, semesters } = req.body;
    const course = await prisma.course.create({
      data: { 
        name,
        semesters: parseInt(semesters)
      }
    });
    res.status(201).json(course);
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'A course with this name already exists.' });
    }
    res.status(500).json({ message: 'Error creating course' });
  }
};

export const bulkDeleteCourses = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).json({ message: 'Invalid format. Expected an array of IDs.' });
    }
    
    await prisma.course.deleteMany({
      where: { id: { in: ids } }
    });
    res.json({ message: 'Courses deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting courses' });
  }
};

export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, semesters } = req.body;
    const course = await prisma.course.update({
      where: { id: parseInt(id) },
      data: { 
        name,
        semesters: parseInt(semesters)
      }
    });
    res.json(course);
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'A course with this name already exists.' });
    }
    res.status(500).json({ message: 'Error updating course' });
  }
};
