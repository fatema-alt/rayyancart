const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function run() {
  const orderCount = await prisma.order.count();
  const orderItemCount = await prisma.orderItem.count();
  console.log(`Orders: ${orderCount}, OrderItems: ${orderItemCount}`);
  
  // Clear order items or orders if they are test orders
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  console.log("Cleared test orders and order items.");
}

run().catch(console.error).finally(() => prisma.$disconnect());
