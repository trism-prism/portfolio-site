import type { Service } from "@/types";
import servicesData from "@content/services.json";

export const getServices = (): Service[] => servicesData as Service[];
