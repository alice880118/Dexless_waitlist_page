export interface WaitlistEntry {
  code: string;
  role: string;
  email: string | null;
}

export const waitlistDatabase: WaitlistEntry[] = [
  { code: "VISION-2026", role: "The Visionary", email: null },
  { code: "ARCHI-8812", role: "The Architect", email: null },
  { code: "STRAT-5543", role: "The Strategist", email: null },
  { code: "ADVEN-9921", role: "The Adventurer", email: null },
  { code: "CREAT-1104", role: "The Creator", email: null },
  { code: "LOGIC-3372", role: "The Logician", email: null },
  { code: "CHAMP-6685", role: "The Champion", email: null },
  { code: "MEDI-4439", role: "The Mediator", email: null },
  { code: "EXEC-7720", role: "The Executive", email: null },
  { code: "CONSUL-125", role: "The Consul", email: null },
  { code: "DEFEND-883", role: "The Defender", email: null },
  { code: "ENTRE-551", role: "The Entrepreneur", email: null },
  { code: "ARTIST-902", role: "The Artist", email: null },
  { code: "SCHOLAR-33", role: "The Scholar", email: null },
  { code: "MASTER-776", role: "The Mastermind", email: null },
  { code: "PILOT-2248", role: "The Pilot", email: null },
  { code: "SAGE-1190", role: "The Sage", email: null },
  { code: "HERO-4452", role: "The Hero", email: null },
  { code: "GIVER-6631", role: "The Giver", email: null },
  { code: "SCOUT-8874", role: "The Scout", email: null },
];

export function findByCode(inputCode: string): WaitlistEntry | undefined {
  return waitlistDatabase.find(
    (item) => item.code.toUpperCase() === inputCode.toUpperCase()
  );
}

export function registerEmail(
  inputCode: string,
  userEmail: string
): { success: boolean; role?: string; message: string } {
  const record = findByCode(inputCode);
  if (!record) {
    return { success: false, message: "Invalid Code" };
  }
  record.email = userEmail;
  return {
    success: true,
    role: record.role,
    message: "Success!",
  };
}

export function getAllRoles(): string[] {
  return waitlistDatabase.map((e) => e.role);
}
