import { Request, Response } from 'express';
import prisma from '../prisma';
import bcrypt from 'bcrypt';
import ExcelJS from 'exceljs';
import xlsx from 'xlsx';

export const getTeachers = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    let whereClause: any = { role: { in: ['TEACHER', 'HOD'] } };

    if (user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { headedDepartment: true }
      });
      const targetDeptId = dbUser?.headedDepartment?.id || dbUser?.departmentId;
      if (targetDeptId) {
        whereClause.departmentId = targetDeptId;
      } else {
        return res.json([]); // HOD with no department sees no teachers
      }
    }

    const teachers = await prisma.user.findMany({
      where: whereClause,
      include: {
        department: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Omit passwords
    const safeTeachers = teachers.map(({ password, ...t }) => t);
    res.json(safeTeachers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching teachers' });
  }
};

export const createTeacher = async (req: Request, res: Response) => {
  try {
    const { email, password, name, role, departmentId } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = (req as any).user;

    let finalDepartmentId = departmentId ? parseInt(departmentId) : null;

    if (user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id }
      });
      if (dbUser && dbUser.departmentId) {
        finalDepartmentId = dbUser.departmentId;
      }
    }

    const teacher = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || 'TEACHER',
        departmentId: finalDepartmentId
      }
    });

    res.status(201).json({ id: teacher.id, email: teacher.email, name: teacher.name, role: teacher.role });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating teacher' });
  }
};

export const bulkDeleteTeachers = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).json({ message: 'Invalid format. Expected an array of IDs.' });
    }
    
    await prisma.user.deleteMany({
      where: { id: { in: ids }, role: { in: ['TEACHER', 'HOD'] } }
    });
    res.json({ message: 'Teachers deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting teachers' });
  }
};

export const updateTeacher = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { email, name, role, departmentId, isActive, password } = req.body;
    
    const dataToUpdate: any = { email, name, role, isActive };
    if (departmentId !== undefined) {
      dataToUpdate.departmentId = departmentId ? parseInt(departmentId) : null;
    }
    
    if (password) {
       dataToUpdate.password = await bcrypt.hash(password, 10);
    }

    const teacher = await prisma.user.update({
      where: { id: parseInt(id) },
      data: dataToUpdate
    });

    const { password: _, ...safeTeacher } = teacher;
    res.json(safeTeacher);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating teacher' });
  }
};

export const exportTeachers = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    let whereClause: any = { role: { in: ['TEACHER', 'HOD'] } };

    if (user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { headedDepartment: true }
      });
      const targetDeptId = dbUser?.headedDepartment?.id || dbUser?.departmentId;
      if (targetDeptId) {
        whereClause.departmentId = targetDeptId;
      } else {
        return res.status(400).json({ message: 'No department assigned to this HOD' });
      }
    }

    const teachers = await prisma.user.findMany({
      where: whereClause,
      include: {
        department: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Teachers');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Role', key: 'role', width: 20 },
      { header: 'Department', key: 'department', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
    ];

    teachers.forEach(teacher => {
      worksheet.addRow({
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
        department: teacher.department?.name || 'Unassigned',
        status: teacher.isActive ? 'Active' : 'Inactive'
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=teachers.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error exporting teachers:', error);
    res.status(500).json({ message: 'Error exporting teachers' });
  }
};

export const importTeachers = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data: any[] = xlsx.utils.sheet_to_json(sheet);

    if (data.length === 0) {
      return res.status(400).json({ message: 'Excel file is empty' });
    }

    const user = (req as any).user;
    let defaultDepartmentId = null;

    if (user.role === 'HOD') {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { headedDepartment: true }
      });
      defaultDepartmentId = dbUser?.headedDepartment?.id || dbUser?.departmentId;
    }

    let importedCount = 0;
    const defaultPassword = await bcrypt.hash('Password123', 10);

    for (const row of data) {
      if (!row.Name || !row.Email) continue;

      const existingTeacher = await prisma.user.findUnique({ where: { email: row.Email } });
      if (!existingTeacher) {
        await prisma.user.create({
          data: {
            name: row.Name,
            email: row.Email,
            password: defaultPassword,
            role: row.Role === 'HOD' ? 'HOD' : 'TEACHER',
            departmentId: defaultDepartmentId || null
          }
        });
        importedCount++;
      }
    }

    res.json({ message: `Successfully imported ${importedCount} teachers. Default password is 'Password123'.` });
  } catch (error) {
    console.error('Error importing teachers:', error);
    res.status(500).json({ message: 'Error importing teachers' });
  }
};
