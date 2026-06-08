import { Request, Response } from 'express';
import prisma from '../prisma';
import bcrypt from 'bcrypt';

export const getQuestions = async (req: Request, res: Response) => {
  try {
    const category = (req.query.category as any) || 'TEACHER';
    const questions = await prisma.feedbackQuestion.findMany({
      where: { category },
      orderBy: { order: 'asc' }
    });
    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching questions' });
  }
};

export const addQuestion = async (req: Request, res: Response) => {
  try {
    const { text, type, isMandatory, category } = req.body;
    
    // Get highest order to append
    const maxOrderQ = await prisma.feedbackQuestion.findFirst({
      where: { category: category || 'TEACHER' },
      orderBy: { order: 'desc' }
    });
    const nextOrder = maxOrderQ ? maxOrderQ.order + 1 : 1;

    const newQuestion = await prisma.feedbackQuestion.create({
      data: {
        text,
        type: type || 'RATING',
        category: category || 'TEACHER',
        isMandatory: isMandatory ?? true,
        order: nextOrder
      }
    });

    res.status(201).json(newQuestion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding question' });
  }
};

export const updateQuestion = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { text, type, isMandatory } = req.body;

    const updatedQuestion = await prisma.feedbackQuestion.update({
      where: { id: parseInt(id) },
      data: { 
        text, 
        type,
        ...(isMandatory !== undefined && { isMandatory })
      }
    });

    res.json(updatedQuestion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating question' });
  }
};

export const deleteQuestion = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.feedbackQuestion.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting question' });
  }
};

export const updatePassword = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating password' });
  }
};
