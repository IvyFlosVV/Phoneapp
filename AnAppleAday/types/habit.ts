export type Habit = {
  id: string;
  name: string;
  isDefault: boolean;
};

/** Map of YYYY-MM-DD → checked habit IDs */
export type CheckInsMap = Record<string, string[]>;
