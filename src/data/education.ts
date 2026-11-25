import type { Education } from "@/types";
import educationData from "@content/education.json";

export const getEducation = (): Education[] => educationData as Education[];
