import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { InvitationService } from './auth/invitation.service.js';
import { PREDEFINED_PLATFORM_ROLES } from './auth/permissions/platform-permissions.js';
import { PrismaService } from './prisma/prisma.service.js';

/**
 * First-time set-up of a new environment: creates the predefined back-office roles and invites
 * the first Platform Administrator, who sets their own password from the emailed link (nothing
 * secret is stored or printed). Safe to run again: roles are updated, and someone already on
 * the back office is left as they are.
 *
 *   node dist/bootstrap-platform.js --email ada@edutrack.ng --first-name Ada --last-name Obi
 *
 * The API must be running too: it delivers the invitation email from the queue.
 */
const USAGE =
  'Usage: node dist/bootstrap-platform.js --email <email> --first-name <name> --last-name <name>';

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: 'string' },
      'first-name': { type: 'string' },
      'last-name': { type: 'string' },
    },
  });
  const email = values.email?.trim().toLowerCase();
  const firstName = values['first-name']?.trim();
  const lastName = values['last-name']?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !firstName || !lastName) {
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }

  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  const log = new Logger('Bootstrap');
  try {
    const prisma = app.get(PrismaService);
    const invitations = app.get(InvitationService);

    const roleIds = new Map<string, string>();
    for (const role of PREDEFINED_PLATFORM_ROLES) {
      const row = await prisma.platformRole.upsert({
        where: { key: role.key },
        create: { ...role, predefined: true },
        update: {
          name: role.name,
          description: role.description,
          permissions: role.permissions,
          predefined: true,
        },
      });
      roleIds.set(role.key, row.id);
    }
    log.warn(`Back-office roles ready (${roleIds.size}).`);

    const existing = await prisma.user.findUnique({
      where: { email },
      include: { platformStaff: true },
    });
    if (existing?.platformStaff && existing.platformStaff.status !== 'DEACTIVATED') {
      log.warn(`${email} is already on the back office (${existing.platformStaff.status}).`);
      return;
    }
    const role = PREDEFINED_PLATFORM_ROLES.find((r) => r.key === 'admin')!;
    const now = new Date();
    const invitationId = await prisma.$transaction(async (tx) => {
      const user = existing ?? (await tx.user.create({ data: { email, firstName, lastName } }));
      const staffData = {
        roleId: roleIds.get('admin')!,
        status: 'INVITED' as const,
        invitedById: null,
        invitedAt: now,
        activatedAt: null,
      };
      const staff = existing?.platformStaff
        ? await tx.platformStaff.update({
            where: { id: existing.platformStaff.id },
            data: staffData,
          })
        : await tx.platformStaff.create({ data: { userId: user.id, ...staffData } });
      const invitation = await tx.invitation.create({
        data: {
          kind: 'PLATFORM_STAFF',
          email,
          userId: user.id,
          platformStaffId: staff.id,
          position: role.name,
          invitedById: null,
          // Replaced with a real token hash when the link is sent.
          tokenHash: `pending:${randomUUID()}`,
          expiresAt: now,
        },
      });
      return invitation.id;
    });
    await invitations.send(invitationId);
    log.warn(`Invitation emailed to ${email} (${role.name}). The link opens the back office.`);
  } finally {
    await app.close();
  }
}

await main();
