import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function run() {
  const invoices = await prisma.invoice.findMany();
  for (const inv of invoices) {
    const cleaned = inv.customerAddress
      .split('\n')
      .filter(
        (l) =>
          !l.toLowerCase().includes('ust-id') &&
          !l.toLowerCase().includes('steuernummer') &&
          !l.toLowerCase().includes('steuer-nr')
      )
      .join('\n');

    if (cleaned !== inv.customerAddress) {
      await prisma.invoice.update({
        where: { id: inv.id },
        data: { customerAddress: cleaned },
      });
      console.log(`Cleaned invoice ${inv.invoiceNumber} address`);
    }
  }

  const customers = await prisma.customer.findMany();
  for (const cust of customers) {
    const cleanedStreet = cust.street
      .split('\n')
      .filter(
        (l) =>
          !l.toLowerCase().includes('ust-id') &&
          !l.toLowerCase().includes('steuernummer') &&
          !l.toLowerCase().includes('steuer-nr')
      )
      .join('\n');

    if (cleanedStreet !== cust.street) {
      await prisma.customer.update({
        where: { id: cust.id },
        data: { street: cleanedStreet },
      });
      console.log(`Cleaned customer ${cust.customerNumber} street`);
    }
  }
}

run()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
