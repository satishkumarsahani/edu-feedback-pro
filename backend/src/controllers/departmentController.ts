import { Request, Response } from 'express';
import prisma from '../prisma';
import ExcelJS from 'exceljs';

export const getDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        hod: {
          select: { name: true, email: true }
        },
        _count: {
          select: { teachers: true }
        }
      }
    });
    res.json(departments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching departments' });
  }
};

export const createDepartment = async (req: Request, res: Response) => {
  try {
    const { name, hodId } = req.body;
    const parsedHodId = hodId ? parseInt(hodId) : null;
    
    const department = await prisma.department.create({
      data: { 
        name,
        hodId: parsedHodId
      }
    });

    if (parsedHodId) {
      await prisma.user.update({
        where: { id: parsedHodId },
        data: { role: 'HOD' }
      });
    }

    res.status(201).json(department);
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'A department with this name or this HOD already exists.' });
    }
    res.status(500).json({ message: 'Error creating department' });
  }
};

export const bulkDeleteDepartments = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).json({ message: 'Invalid format. Expected an array of IDs.' });
    }
    
    await prisma.department.deleteMany({
      where: { id: { in: ids } }
    });
    res.json({ message: 'Departments deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting departments' });
  }
};

export const updateDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, hodId } = req.body;
    const parsedHodId = hodId ? parseInt(hodId) : null;

    // Optional: if there was a previous HOD, we could downgrade them to TEACHER, 
    // but they might be HOD of another dept. For now, just upgrade the new one.
    
    const department = await prisma.department.update({
      where: { id: parseInt(id) },
      data: { 
        name,
        hodId: parsedHodId
      }
    });

    if (parsedHodId) {
      await prisma.user.update({
        where: { id: parsedHodId },
        data: { role: 'HOD' }
      });
    }

    res.json(department);
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'A department with this name or this HOD already exists.' });
    }
    res.status(500).json({ message: 'Error updating department' });
  }
};

export const exportDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        hod: {
          select: { name: true, email: true }
        },
        _count: {
          select: { teachers: true }
        }
      }
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Departments');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Department Name', key: 'name', width: 30 },
      { header: 'HOD Name', key: 'hodName', width: 25 },
      { header: 'HOD Email', key: 'hodEmail', width: 30 },
      { header: 'Total Teachers', key: 'totalTeachers', width: 15 },
    ];

    departments.forEach(dept => {
      worksheet.addRow({
        id: dept.id,
        name: dept.name,
        hodName: dept.hod?.name || 'Unassigned',
        hodEmail: dept.hod?.email || 'N/A',
        totalTeachers: dept._count.teachers
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=departments.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error exporting departments:', error);
    res.status(500).json({ message: 'Error exporting departments' });
  }
};
