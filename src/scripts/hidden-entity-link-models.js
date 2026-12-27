/** World document types and the stored setting suffixes used since v12. */
export const directories = {
  Actor: "actors",
  Item: "items",
  JournalEntry: "journals",
  RollTable: "rolltables",
  Cards: "cards",
  Scene: "scenes",
};

export const sidebarTabs = [
  "chat",
  "combat",
  "scenes",
  "placeables",
  "actors",
  "items",
  "journal",
  "tables",
  "cards",
  "macros",
  "playlists",
  "compendium",
  "settings",
];

/** Persisted filter values. These are distinct from Foundry ownership levels. */
export const HiddenEntityLinkPermissions = {
  EMPTY: 0,
  NONE: 1,
  LIMITED: 2,
  OBSERVER: 3,
  OWNER: 4,
  ONLY_LIMITED: 5,
  ONLY_OBSERVER: 6,
};
