const FIELDS_KEY = "agrove_fields";
const ACTIVITIES_KEY = "agrove_activities";
const PROFILE_KEY = "agrove_profile";

const defaultFields = [
  { id: 1, name: "Main Field", area: 2.5, crop: "Wheat", soil: "Black Soil" },
  { id: 2, name: "Vegetable Field", area: 1.5, crop: "Tomato", soil: "Alluvial Soil" },
];

const defaultActivities = [
  { id: 1, fieldId: 1, type: "Sowing", date: "2026-09-15", notes: "Wheat seeds were sown in the main field." },
  { id: 2, fieldId: 1, type: "Irrigation", date: "2026-09-12", notes: "Irrigation was completed for the wheat crop." },
];

const defaultProfile = {
  name: "Farmer",
  email: "farmer@example.com",
  phone: "+91 XXXXX XXXXX",
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(key, JSON.stringify(fallback));
  } catch {
    // storage unavailable: use defaults
  }
  return fallback;
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: ignore
  }
}

/* ---------- FIELDS ---------- */

export const getFields = () => read(FIELDS_KEY, defaultFields);

export const addField = (field) => {
  const fields = getFields();
  write(FIELDS_KEY, [...fields, { ...field, id: Date.now() }]);
};

export const getFieldById = (id) =>
  getFields().find((f) => String(f.id) === String(id));

export const updateField = (id, changes) => {
  write(
    FIELDS_KEY,
    getFields().map((f) =>
      String(f.id) === String(id) ? { ...f, ...changes } : f
    )
  );
};

// Deleting a field also removes that field's activities
export const deleteField = (id) => {
  write(
    FIELDS_KEY,
    getFields().filter((f) => String(f.id) !== String(id))
  );
  write(
    ACTIVITIES_KEY,
    getActivities().filter((a) => String(a.fieldId) !== String(id))
  );
};

/* ---------- ACTIVITIES ---------- */

export const getActivities = () => read(ACTIVITIES_KEY, defaultActivities);

export const addActivity = (activity) => {
  const activities = getActivities();
  write(ACTIVITIES_KEY, [...activities, { ...activity, id: Date.now() }]);
};

export const deleteActivity = (id) => {
  write(
    ACTIVITIES_KEY,
    getActivities().filter((a) => a.id !== id)
  );
};

// Harvest activities with a yield, summed per field (used by Yield Summary)
export const getHarvests = () => {
  const totals = {};
  getActivities()
    .filter((a) => a.type === "Harvest" && a.yieldKg)
    .forEach((a) => {
      totals[a.fieldId] = (totals[a.fieldId] || 0) + Number(a.yieldKg);
    });
  return Object.entries(totals).map(([fieldId, yieldKg]) => ({
    fieldId: Number(fieldId),
    yieldKg,
  }));
};

/* ---------- PROFILE ---------- */

export const getProfile = () => read(PROFILE_KEY, defaultProfile);

export const saveProfile = (profile) => write(PROFILE_KEY, profile);