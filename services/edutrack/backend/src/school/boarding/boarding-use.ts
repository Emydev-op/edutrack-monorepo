import type { TenantTx } from '../shared/tenant-tx.js';

/** The places taken in rooms this session, by room id. */
export async function roomUse(db: TenantTx, sessionId: string, roomIds?: string[]) {
  const rows = await db.bedAllocation.findMany({
    where: {
      ...(roomIds && { roomId: { in: roomIds } }),
      enrollment: { sessionId, status: 'ACTIVE' },
    },
    select: { roomId: true, bed: true },
  });
  const use = new Map<string, { taken: number; beds: Set<string> }>();
  for (const r of rows) {
    const u = use.get(r.roomId) ?? { taken: 0, beds: new Set<string>() };
    u.taken++;
    if (r.bed) u.beds.add(r.bed);
    use.set(r.roomId, u);
  }
  return use;
}

/** The session boarding works on: the Active one, else the next Upcoming one. */
export async function boardingSession(db: TenantTx) {
  return (
    (await db.academicSession.findFirst({
      where: { status: 'ACTIVE' },
      select: { id: true, name: true },
    })) ??
    (await db.academicSession.findFirst({
      where: { status: 'UPCOMING' },
      orderBy: { startsOn: 'asc' },
      select: { id: true, name: true },
    }))
  );
}

/** Whether a campus takes boarders in a class level. */
export async function boardsAt(db: TenantTx, branchId: string, levelId: string) {
  const level = await db.classLevel.findFirst({
    where: { id: levelId },
    select: { sectionId: true },
  });
  if (!level) return false;
  const bs = await db.branchSection.findFirst({
    where: { branchId, sectionId: level.sectionId, boarding: true },
    select: { boardingLevelIds: true },
  });
  return !!bs && (!bs.boardingLevelIds.length || bs.boardingLevelIds.includes(levelId));
}

/** Whether a hostel room takes a student of this class and gender (its own and its hostel's rules). */
export function placeFits(
  room: { archivedAt: Date | null; levelIds: string[] },
  hostel: { archivedAt: Date | null; branchId: string; levelIds: string[]; gender: string },
  student: { branchId: string; levelId: string; gender: string },
) {
  return (
    !room.archivedAt &&
    !hostel.archivedAt &&
    hostel.branchId === student.branchId &&
    (!hostel.levelIds.length || hostel.levelIds.includes(student.levelId)) &&
    (!room.levelIds.length || room.levelIds.includes(student.levelId)) &&
    (hostel.gender === 'MIXED' ||
      (hostel.gender === 'BOYS' && student.gender === 'MALE') ||
      (hostel.gender === 'GIRLS' && student.gender === 'FEMALE'))
  );
}

/**
 * Carries a boarder into the next session's enrolment: they stay a boarder where their new class
 * boards. They keep their room and bed when it still takes their class and is free; otherwise
 * (a room kept for JSS 1, say, or a hostel for juniors) they get the first free place that fits
 * at the campus, in their old hostel first; with none free they wait for a place.
 */
export async function carryBoarding(
  db: TenantTx,
  schoolId: string,
  fromEnrollmentId: string,
  to: { id: string; sessionId: string; branchId: string; levelId: string },
  on: Date,
) {
  const from = await db.enrollment.findFirst({
    where: { id: fromEnrollmentId },
    select: {
      boarding: true,
      student: { select: { gender: true } },
      bedAllocation: { include: { room: { include: { hostel: true } } } },
    },
  });
  if (!from?.boarding) return { boarding: false, placed: false };
  const boards = await boardsAt(db, to.branchId, to.levelId);
  await db.enrollment.update({ where: { id: to.id }, data: { boarding: boards } });
  if (!boards) return { boarding: false, placed: false };
  const who = { branchId: to.branchId, levelId: to.levelId, gender: from.student.gender };
  const a = from.bedAllocation;
  const place = (roomId: string, bed: string | null) =>
    db.bedAllocation.create({
      data: {
        schoolId,
        enrollmentId: to.id,
        sessionId: to.sessionId,
        roomId,
        bed,
        allocatedOn: on,
      },
    });

  if (a && placeFits(a.room, a.room.hostel, who)) {
    const use = (await roomUse(db, to.sessionId, [a.room.id])).get(a.room.id);
    if ((use?.taken ?? 0) < a.room.capacity && !(a.bed && use?.beds.has(a.bed))) {
      await place(a.room.id, a.bed);
      return { boarding: true, placed: true, moved: false };
    }
  }
  // Another place that fits: the old hostel's rooms first, then the campus's other hostels.
  const rooms = await db.hostelRoom.findMany({
    where: { archivedAt: null, hostel: { branchId: to.branchId, archivedAt: null } },
    include: { hostel: true },
    orderBy: [{ hostel: { name: 'asc' } }, { sortOrder: 'asc' }, { name: 'asc' }],
  });
  const fitting = rooms
    .filter((r) => placeFits(r, r.hostel, who))
    .sort(
      (x, y) => Number(y.hostelId === a?.room.hostelId) - Number(x.hostelId === a?.room.hostelId),
    );
  if (!fitting.length) return { boarding: true, placed: false, moved: false };
  const use = await roomUse(
    db,
    to.sessionId,
    fitting.map((r) => r.id),
  );
  for (const r of fitting) {
    const u = use.get(r.id) ?? { taken: 0, beds: new Set<string>() };
    if (u.taken >= r.capacity) continue;
    const bed = r.beds.length ? (r.beds.find((b) => !u.beds.has(b)) ?? null) : null;
    if (r.beds.length && !bed) continue;
    await place(r.id, bed);
    return { boarding: true, placed: true, moved: true };
  }
  return { boarding: true, placed: false, moved: false };
}

export interface BoardingPlace {
  hostel: string;
  floor: string | null;
  room: string;
  bed: string | null;
  houseStaff: { staffId: string; name: string; role: string }[];
}

/**
 * Where each of these students boards this session (null: a day student, or a boarder waiting for
 * a place: `placed` false), with the house master or mistress and their floor's master.
 */
export async function boardingOf(db: TenantTx, studentIds: string[], sessionId: string) {
  const rows = await db.enrollment.findMany({
    where: { studentId: { in: studentIds }, sessionId, status: 'ACTIVE', boarding: true },
    select: {
      studentId: true,
      bedAllocation: {
        select: {
          bed: true,
          room: {
            select: {
              name: true,
              floorId: true,
              floor: { select: { name: true } },
              hostel: {
                select: {
                  name: true,
                  staff: {
                    select: {
                      staffId: true,
                      role: true,
                      floorId: true,
                      staff: {
                        select: {
                          title: true,
                          firstName: true,
                          lastName: true,
                          status: true,
                          gender: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  const out = new Map<string, { placed: boolean; place: BoardingPlace | null }>();
  for (const r of rows) {
    const a = r.bedAllocation;
    out.set(r.studentId, {
      placed: !!a,
      place: a
        ? {
            hostel: a.room.hostel.name,
            floor: a.room.floor?.name ?? null,
            room: a.room.name,
            bed: a.bed,
            houseStaff: a.room.hostel.staff
              .filter(
                (s) =>
                  s.staff.status === 'ACTIVE' &&
                  (s.role === 'HOUSE_MASTER' ||
                    (s.role === 'FLOOR_MASTER' && s.floorId === a.room.floorId)),
              )
              .map((s) => ({
                staffId: s.staffId,
                name: [s.staff.title, s.staff.firstName, s.staff.lastName]
                  .filter(Boolean)
                  .join(' '),
                // "House mistress" for a woman, "House master" for a man (both when not recorded).
                role: `${s.role === 'HOUSE_MASTER' ? 'House' : 'Floor'} ${
                  s.staff.gender === 'FEMALE'
                    ? 'mistress'
                    : s.staff.gender === 'MALE'
                      ? 'master'
                      : 'master / mistress'
                }`,
              })),
          }
        : null,
    });
  }
  return out;
}
