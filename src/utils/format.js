const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function splitIsoDate(dateInput) {
  if (!dateInput) {
    return { day: "--", month: "---", year: "----", monthYear: "--- ----", fullDate: "—" };
  }
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    return { day: "--", month: "---", year: "----", monthYear: "--- ----", fullDate: "—" };
  }
  const day = String(d.getUTCDate()).padStart(2, "0");
  const monthIdx = d.getUTCMonth();
  const year = String(d.getUTCFullYear());
  const month = MONTHS[monthIdx];
  return {
    day,
    month,
    year,
    monthYear: `${month} ${year}`,
    fullDate: `${Number(day)} ${FULL_MONTHS[monthIdx]} ${year}`,
    inputDate: `${year}-${String(monthIdx + 1).padStart(2, "0")}-${day}`,
  };
}

export function formatActivityTitle(activity) {
  const type = (activity?.activityType || "").toLowerCase();
  const labels = {
    sowing: "Crop sowing",
    irrigation: "Field irrigation",
    pesticide: "Pesticide application",
    fertiliser: "Fertiliser application",
    harvest: "Crop harvest",
  };
  const crop = activity?.fieldId?.mainCrop;
  if (crop && type === "sowing") return `${crop} sowing`;
  if (crop && type === "harvest") return `${crop} harvest`;
  return labels[type] || "Farm activity";
}

export function getDashboardPillClass(activityType) {
  switch ((activityType || "").toLowerCase()) {
    case "sowing":
      return "pill-green";
    case "irrigation":
      return "pill-blue";
    case "fertiliser":
      return "pill-orange";
    case "pesticide":
      return "pill-red";
    case "harvest":
      return "pill-gold";
    default:
      return "pill-green";
  }
}

export function getActivityTypeClass(activityType) {
  switch ((activityType || "").toLowerCase()) {
    case "sowing":
      return "activity-sowing";
    case "irrigation":
      return "activity-irrigation";
    case "fertiliser":
      return "activity-fertiliser";
    case "pesticide":
      return "activity-pesticide";
    case "harvest":
      return "activity-harvest";
    default:
      return "activity-sowing";
  }
}

export function getTimelineTypeClass(activityType) {
  switch ((activityType || "").toLowerCase()) {
    case "sowing":
      return "timeline-sowing";
    case "irrigation":
      return "timeline-irrigation";
    case "fertiliser":
      return "timeline-fertiliser";
    case "pesticide":
      return "timeline-pesticide";
    case "harvest":
      return "timeline-harvest";
    default:
      return "timeline-sowing";
  }
}

export function formatRoleLabel(role = "farmer") {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function formatYieldWeight(kgValue) {
  const kg = Number(kgValue || 0);
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(2)} t`;
  }
  const rounded = Math.round(kg * 10) / 10;
  return `${rounded.toLocaleString()} kg`;
}

export const SEASON_PRESETS = [
  { id: "all", label: "All time" },
  { id: "kharif", label: "Kharif (Jun–Oct)" },
  { id: "rabi", label: "Rabi (Nov–Mar)" },
  { id: "zaid", label: "Zaid (Apr–May)" },
  { id: "custom", label: "Custom range" },
];

export function getSeasonDateRange(preset, year = new Date().getFullYear()) {
  const y = Number(year) || new Date().getFullYear();
  switch (preset) {
    case "kharif":
      return { from: `${y}-06-01`, to: `${y}-10-31` };
    case "rabi":
      return { from: `${y}-11-01`, to: `${y + 1}-03-31` };
    case "zaid":
      return { from: `${y}-04-01`, to: `${y}-05-31` };
    case "all":
    default:
      return { from: "", to: "" };
  }
}

export function downloadCsvBlob(data, filenamePrefix) {
  const dateStamp = new Date().toISOString().split("T")[0];
  const filename = `${filenamePrefix}_${dateStamp}.csv`;
  const url = window.URL.createObjectURL(new Blob([data], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
