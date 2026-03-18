import { prisma } from "./prisma";

export async function createNotification(params: {
  userId: string;
  title: string;
  message: string;
  link?: string;
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      title: params.title,
      message: params.message,
      link: params.link,
    },
  });
}

export async function notifyByRole(role: string, params: { title: string; message: string; link?: string }) {
  const users = await prisma.user.findMany({
    where: { roles: { some: { name: role } } },
    select: { id: true },
  });

  return Promise.all(
    users.map((user) =>
      createNotification({ userId: user.id, ...params })
    )
  );
}
