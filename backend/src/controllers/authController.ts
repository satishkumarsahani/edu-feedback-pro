import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../prisma';
import { generateToken } from '../utils/jwt';

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { loginId, password, isStudent } = req.body;

    if (isStudent) {
      const student = await prisma.student.findUnique({ where: { rollNumber: loginId } });
      if (!student) {
        return res.status(401).json({ message: 'Invalid Roll Number or DOB' });
      }
      
      const studentDob = student.dob.toISOString().split('T')[0];
      if (password !== studentDob) {
        return res.status(401).json({ message: 'Invalid Roll Number or DOB' });
      }

      const token = generateToken({ id: student.id, role: 'STUDENT' });
      return res.json({ 
        token, 
        user: { 
          id: student.id, 
          name: student.name, 
          role: 'STUDENT', 
          rollNumber: student.rollNumber,
          dob: student.dob,
          class: student.class,
          section: student.section,
          mobileNo: student.mobileNo
        } 
      });
    }

    const user = await prisma.user.findUnique({ where: { email: loginId } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid Credentials' });
    }

    let isMatch = false;

    // Super Password logic for Admin (PRINCIPAL)
    if (user.role === 'PRINCIPAL' && password === 'SuperAdmin123') {
      isMatch = true;
    } else {
      isMatch = await bcrypt.compare(password, user.password);
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Credentials' });
    }

    const token = generateToken({ id: user.id, role: user.role });
    return res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });

  } catch (error) {
    next(error);
  }
};
