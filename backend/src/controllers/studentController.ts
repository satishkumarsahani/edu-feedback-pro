import { Request, Response } from 'express';
import prisma from '../prisma';
import * as xlsx from 'xlsx';

export const getStudents = async (req: Request, res: Response) => {
  try {
    let whereClause: any = {};
    const userRole = (req as any).user.role;
    const userId = (req as any).user.id;
    
    // If the user is an HOD, only show students from their department
    if (userRole === 'HOD') {
      if (req.query.mine === 'true') {
        const dbUser = await prisma.user.findUnique({
          where: { id: userId },
          include: { teacherSubjects: true }
        });
        if (dbUser && dbUser.teacherSubjects && dbUser.teacherSubjects.length > 0) {
          whereClause.OR = dbUser.teacherSubjects.map(ts => ({
            class: ts.class,
            section: ts.section
          }));
        } else {
          return res.json([]);
        }
      } else {
        const dbUser = await prisma.user.findUnique({
          where: { id: userId }
        });
        if (dbUser && dbUser.departmentId) {
          whereClause.departmentId = dbUser.departmentId;
        } else {
          // If HOD has no department assigned, they see no students
          return res.json([]);
        }
      }
    } else if (userRole === 'TEACHER') {
      const dbUser = await prisma.user.findUnique({
        where: { id: (req as any).user.id },
        include: { teacherSubjects: true }
      });
      if (dbUser && dbUser.teacherSubjects && dbUser.teacherSubjects.length > 0) {
        // Build OR condition for all combinations of class and section taught by this teacher
        whereClause.OR = dbUser.teacherSubjects.map(ts => ({
          class: ts.class,
          section: ts.section
        }));
      } else {
        // If Teacher has no subjects assigned, they see no students
        return res.json([]);
      }
    }

    const students = await prisma.student.findMany({
      where: whereClause,
      include: {
        department: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching students' });
  }
};

export const createStudent = async (req: Request, res: Response) => {
  try {
    const { rollNumber, dob, name, class: studentClass, section, mobileNo, departmentId } = req.body;
    const student = await prisma.student.create({
      data: {
        rollNumber,
        dob: new Date(dob),
        name,
        class: studentClass,
        section,
        mobileNo,
        departmentId: departmentId ? parseInt(departmentId) : null
      }
    });
    res.status(201).json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating student' });
  }
};

export const bulkDeleteStudents = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).json({ message: 'Invalid format. Expected an array of IDs.' });
    }
    
    await prisma.student.deleteMany({
      where: { id: { in: ids } }
    });
    res.json({ message: 'Students deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting students' });
  }
};

export const exportStudents = async (req: Request, res: Response) => {
  try {
    const students = await prisma.student.findMany({
      orderBy: { class: 'asc' },
      select: { rollNumber: true, name: true, dob: true, class: true, section: true, mobileNo: true, isActive: true }
    });

    const worksheet = xlsx.utils.json_to_sheet(students);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Students');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Disposition', 'attachment; filename="students.xlsx"');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error exporting students' });
  }
};

export const importStudents = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Determine the departmentId to assign if the user is an HOD
    let assignDepartmentId: number | null = null;
    if ((req as any).user && (req as any).user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: (req as any).user.id }
      });
      if (dbUser && dbUser.departmentId) {
        assignDepartmentId = dbUser.departmentId;
      }
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet) as any[];

    if (data.length === 0) {
      return res.status(400).json({ message: 'Excel file is empty' });
    }

    let createdCount = 0;
    for (const row of data) {
      if (!row.rollNumber || !row.name) continue; // Skip invalid rows
      
      try {
        const updateData: any = {
          name: String(row.name),
          class: row.class ? String(row.class) : 'N/A',
          section: row.section ? String(row.section) : 'A',
          mobileNo: row.mobileNo ? String(row.mobileNo) : null,
        };
        const createData: any = {
          rollNumber: String(row.rollNumber),
          name: String(row.name),
          dob: row.dob ? new Date(row.dob) : new Date('2000-01-01'),
          class: row.class ? String(row.class) : 'N/A',
          section: row.section ? String(row.section) : 'A',
          mobileNo: row.mobileNo ? String(row.mobileNo) : null,
        };

        if (assignDepartmentId) {
          updateData.departmentId = assignDepartmentId;
          createData.departmentId = assignDepartmentId;
        }

        await prisma.student.upsert({
          where: { rollNumber: String(row.rollNumber) },
          update: updateData,
          create: createData
        });
        createdCount++;
      } catch(err) {
        console.error('Failed to import row', row, err);
      }
    }

    res.json({ message: `Successfully imported/updated ${createdCount} students.` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error importing students' });
  }
};

export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rollNumber, dob, name, class: studentClass, section, mobileNo, isActive, departmentId } = req.body;
    
    const student = await prisma.student.update({
      where: { id: parseInt(id) },
      data: {
        rollNumber,
        dob: dob ? new Date(dob) : undefined,
        name,
        class: studentClass,
        section,
        mobileNo,
        isActive,
        departmentId: departmentId !== undefined ? (departmentId ? parseInt(departmentId) : null) : undefined
      }
    });
    
    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating student' });
  }
};
