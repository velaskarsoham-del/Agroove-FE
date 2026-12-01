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
