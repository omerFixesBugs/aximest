// Jantrik School demo: sample data only. A placeholder interface until real
// screenshots land in design-refs/jantrik-school/. "Reset demo" returns to it.

export const SCHOOL = {
  name: "Sample High School",
  totalStudents: 1240,
  /** Fees collected this month before the ones listed under Fees. */
  feesBefore: 812000,
};

export const CLASSES = ["Class 8", "Class 9"] as const;
export type ClassName = (typeof CLASSES)[number];

export const STUDENTS: {
  roll: number;
  name: string;
  cls: ClassName;
  section: string;
  guardian: string;
  phone: string;
  admitted: string;
}[] = [
  { roll: 1, name: "Ayesha Rahman", cls: "Class 8", section: "A", guardian: "Mr. Rahman", phone: "01XXX-XXX211", admitted: "Jan 2022" },
  { roll: 2, name: "Tanvir Hasan", cls: "Class 8", section: "A", guardian: "Mrs. Hasan", phone: "01XXX-XXX342", admitted: "Jan 2022" },
  { roll: 3, name: "Nusrat Jahan", cls: "Class 8", section: "A", guardian: "Mr. Alam", phone: "01XXX-XXX419", admitted: "Jan 2023" },
  { roll: 4, name: "Rafiul Islam", cls: "Class 8", section: "A", guardian: "Mr. Islam", phone: "01XXX-XXX506", admitted: "Jan 2022" },
  { roll: 5, name: "Sumaiya Akter", cls: "Class 8", section: "A", guardian: "Mrs. Akter", phone: "01XXX-XXX618", admitted: "Feb 2022" },
  { roll: 6, name: "Mahin Chowdhury", cls: "Class 8", section: "A", guardian: "Mr. Chowdhury", phone: "01XXX-XXX733", admitted: "Jan 2022" },
  { roll: 1, name: "Farhana Sultana", cls: "Class 9", section: "B", guardian: "Mr. Sultan", phone: "01XXX-XXX804", admitted: "Jan 2021" },
  { roll: 2, name: "Imran Hossain", cls: "Class 9", section: "B", guardian: "Mrs. Hossain", phone: "01XXX-XXX915", admitted: "Jan 2021" },
  { roll: 3, name: "Lamia Haque", cls: "Class 9", section: "B", guardian: "Mr. Haque", phone: "01XXX-XXX127", admitted: "Jan 2021" },
  { roll: 4, name: "Sabbir Ahmed", cls: "Class 9", section: "B", guardian: "Mr. Ahmed", phone: "01XXX-XXX238", admitted: "Mar 2021" },
];

export const FEES: {
  id: string;
  student: string;
  cls: ClassName;
  item: string;
  amount: number;
  paid: boolean;
  method?: "bKash" | "Nagad" | "Cash";
}[] = [
  { id: "f1", student: "Ayesha Rahman", cls: "Class 8", item: "Tuition, November", amount: 2500, paid: true, method: "bKash" },
  { id: "f2", student: "Tanvir Hasan", cls: "Class 8", item: "Tuition, November", amount: 2500, paid: false },
  { id: "f3", student: "Nusrat Jahan", cls: "Class 8", item: "Tuition, November", amount: 2500, paid: true, method: "Nagad" },
  { id: "f4", student: "Rafiul Islam", cls: "Class 8", item: "Exam fee, half-yearly", amount: 800, paid: false },
  { id: "f5", student: "Farhana Sultana", cls: "Class 9", item: "Tuition, November", amount: 3000, paid: true, method: "Cash" },
  { id: "f6", student: "Imran Hossain", cls: "Class 9", item: "Tuition, November", amount: 3000, paid: false },
  { id: "f7", student: "Lamia Haque", cls: "Class 9", item: "Tuition, November", amount: 3000, paid: true, method: "bKash" },
  { id: "f8", student: "Sabbir Ahmed", cls: "Class 9", item: "Tuition, November", amount: 3000, paid: false },
];

export const SUBJECTS = ["Bangla", "English", "Mathematics", "Science", "Bangladesh & Global Studies", "Religion"];

/** Half-yearly marks out of 100, in SUBJECTS order. */
export const MARKS: Record<string, number[]> = {
  "Ayesha Rahman": [84, 88, 92, 81, 79, 90],
  "Tanvir Hasan": [72, 65, 70, 68, 74, 80],
  "Nusrat Jahan": [91, 86, 95, 89, 84, 93],
  "Rafiul Islam": [58, 49, 62, 55, 60, 71],
  "Sumaiya Akter": [77, 81, 74, 79, 82, 85],
  "Mahin Chowdhury": [66, 59, 45, 61, 64, 70],
  "Farhana Sultana": [88, 90, 85, 87, 83, 92],
  "Imran Hossain": [70, 74, 81, 76, 69, 78],
  "Lamia Haque": [79, 84, 77, 80, 81, 86],
  "Sabbir Ahmed": [52, 48, 31, 50, 55, 62],
};

/** Today's register for Class 8, section A: true is present. */
export const ATTENDANCE: Record<string, boolean> = {
  "Ayesha Rahman": true,
  "Tanvir Hasan": true,
  "Nusrat Jahan": true,
  "Rafiul Islam": false,
  "Sumaiya Akter": true,
  "Mahin Chowdhury": true,
};
