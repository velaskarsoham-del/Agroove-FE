export const fieldsMock = [
  { id: 1, name: 'North Plot', area: 2.5, crop: 'Wheat', soil: 'Loamy' },
  { id: 2, name: 'River Field', area: 1.2, crop: 'Rice', soil: 'Clay' },
  { id: 3, name: 'East Plot', area: 3.1, crop: 'Wheat', soil: 'Sandy' },
];

export const harvestsMock = [
  { fieldId: 1, yieldKg: 9000 },
  { fieldId: 2, yieldKg: 4200 },
];

export const advisoryData = [
  { crop: 'Wheat', soil: 'Loamy', category: 'SOWING', title: 'Sowing window',
    text: 'Sow in November for best yield. Keep row spacing around 20 cm.', img: '' },
  { crop: 'Wheat', soil: 'Loamy', category: 'IRRIGATION', title: 'Key irrigation stages',
    text: 'Irrigate at crown root stage and again at flowering.', img: '' },
  { crop: 'Wheat', soil: 'Sandy', category: 'IRRIGATION', title: 'Light, frequent watering',
    text: 'Sandy soil drains fast. Use shorter gaps between lighter irrigations.', img: '' },
  { crop: 'Rice', soil: 'Clay', category: 'IRRIGATION', title: 'Standing water',
    text: 'Clay holds water well. Keep a shallow layer of standing water early on.', img: '' },
];