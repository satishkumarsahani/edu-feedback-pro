const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const user = await prisma.user.create({
      data: {
        email: 'test_x@gmail.com',
        password: 'x',
        name: 'X',
        role: 'TEACHER',
        departmentId: null
      }
    });
    console.log('Create OK', user.id);
    
    await prisma.user.update({
      where: { id: user.id },
      data: { name: 'Y' }
    });
    console.log('Update OK');
    
    await prisma.user.delete({
      where: { id: user.id }
    });
    console.log('Delete OK');
  } catch(e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
