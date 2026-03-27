export const leadStatuses = ["NEW", "QUALIFIED", "PROPOSAL", "WON", "LOST"] as const;

export type LeadStatusValue = (typeof leadStatuses)[number];
