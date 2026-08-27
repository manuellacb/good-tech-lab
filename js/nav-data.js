// Chapter / subchapter navigation map for The Frontiers of Impact Tech.
// Page numbers are 1-indexed physical PDF pages, verified against the source file.

export const NAV = [
  {
    id: "foreword",
    label: "Foreword & Summary",
    page: 1,
  },
  {
    id: "ch1",
    label: "1. The Ultimate Moonshot",
    page: 23,
  },
  {
    id: "ch2",
    label: "2. The Rise of Impact Tech",
    page: 30,
    children: [
      { id: "ch2-1", label: "2.1 Defining Impact Tech", page: 32 },
      { id: "ch2-2", label: "2.2 Drivers of Growth", page: 38 },
      { id: "ch2-3", label: "2.3 Impact Tech Strategies", page: 45 },
      { id: "ch2-4", label: "Leapfrog Into the Future of Development", page: 57 },
    ],
  },
  {
    id: "ch3",
    label: "3. Impact Tech Across the Global Goals",
    page: 61,
    children: [
      { id: "ch3-1", label: "1. No Poverty", page: 65 },
      { id: "ch3-2", label: "2. Zero Hunger", page: 69 },
      { id: "ch3-3", label: "3. Good Health and Wellbeing", page: 76 },
      { id: "ch3-4", label: "4. Quality Education", page: 82 },
      { id: "ch3-5", label: "5. Gender Equality", page: 87 },
      { id: "ch3-6", label: "6. Clean Water and Sanitation", page: 91 },
      { id: "ch3-7", label: "7. Affordable and Clean Energy", page: 97 },
      { id: "ch3-8", label: "8. Decent Work and Economic Growth", page: 105 },
      { id: "ch3-9", label: "9. Industry, Innovation and Infrastructure", page: 110 },
      { id: "ch3-10", label: "10. Reduced Inequalities", page: 116 },
      { id: "ch3-11", label: "11. Sustainable Cities and Communities", page: 121 },
      { id: "ch3-12", label: "12. Responsible Consumption and Production", page: 132 },
      { id: "ch3-13", label: "13. Climate Action", page: 139 },
      { id: "ch3-14", label: "14. Life Below Water", page: 148 },
      { id: "ch3-15", label: "15. Life on Land", page: 154 },
      { id: "ch3-16", label: "16. Peace, Justice and Strong Institutions", page: 159 },
      { id: "ch3-17", label: "17. Partnerships for the Goals", page: 166 },
    ],
  },
  {
    id: "ch4",
    label: "4. Technology Risks and Challenges",
    page: 172,
    children: [
      { id: "ch4-1", label: "4.1 Critical Risks", page: 175 },
      { id: "ch4-2", label: "4.2 Root Causes", page: 189 },
    ],
  },
  {
    id: "ch5",
    label: "5. Impact Management",
    page: 198,
    children: [
      { id: "ch5-1", label: "5.1 A Compass for Impact", page: 200 },
      { id: "ch5-2", label: "5.2 Impact Strategy", page: 203 },
      { id: "ch5-3", label: "5.3 Impact Measurement", page: 209 },
      { id: "ch5-4", label: "5.4 Impact Reporting", page: 216 },
      { id: "ch5-5", label: "5.5 The Future of Impact Data", page: 218 },
    ],
  },
  {
    id: "ch6",
    label: "6. The Way Forward",
    page: 220,
    children: [
      { id: "ch6-1", label: "Special Thanks", page: 226 },
      { id: "ch6-2", label: "Interviewees", page: 227 },
      { id: "ch6-3", label: "Bibliography", page: 231 },
    ],
  },
];

export const TOTAL_PAGES = 248;
