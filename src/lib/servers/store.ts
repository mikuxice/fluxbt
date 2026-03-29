import type { ServerConnection } from '@prisma/client';
import { db } from '@/lib/db';
import { encryptPassword, decryptPassword } from '@/lib/crypto';
import { normalizeServerEndpoint } from '@/lib/servers/normalize';
import type { ServerConnectionInput, ServerConnectionUpdateInput } from '@/lib/servers/types';

function withDecryptedPassword<T extends ServerConnection | null>(server: T): T {
  if (!server) return server;
  return { ...server, password: decryptPassword(server.password) };
}

export async function listServerConnections(userId: string) {
  const servers = await db.serverConnection.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });
  return servers.map(withDecryptedPassword);
}

export async function getServerConnectionById(userId: string, serverId: string) {
  const server = await db.serverConnection.findFirst({
    where: {
      id: serverId,
      userId,
    },
  });
  return withDecryptedPassword(server);
}

export async function createServerConnection(userId: string, input: ServerConnectionInput) {
  const endpoint = normalizeServerEndpoint(input.host, input.port);

  return db.serverConnection.create({
    data: {
      userId,
      name: input.name.trim(),
      type: input.type,
      protocol: endpoint.protocol,
      host: endpoint.host,
      port: endpoint.port,
      username: input.username.trim(),
      password: encryptPassword(input.password),
    },
  });
}

export async function updateServerConnection(
  userId: string,
  serverId: string,
  input: ServerConnectionUpdateInput,
) {
  const endpoint = normalizeServerEndpoint(input.host, input.port);
  const existing = await getServerConnectionById(userId, serverId);

  if (!existing) {
    return null;
  }

  const newPassword = input.password?.trim()
    ? encryptPassword(input.password)
    : existing.password;

  const result = await db.serverConnection.updateMany({
    where: {
      id: serverId,
      userId,
    },
    data: {
      name: input.name.trim(),
      type: input.type,
      protocol: endpoint.protocol,
      host: endpoint.host,
      port: endpoint.port,
      username: input.username.trim(),
      password: newPassword,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return getServerConnectionById(userId, serverId);
}

export async function deleteServerConnection(userId: string, serverId: string) {
  return db.serverConnection.deleteMany({
    where: {
      id: serverId,
      userId,
    },
  });
}
