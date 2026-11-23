/**
 * Занятие, добавленное в «Назначить своего ученика» (инструктор и админ).
 */
export interface AssignedLesson {
  date: string;
  startTime: string;
  duration: string;
  sportId: number;
  sportType: string;
  adults: number;
  children: number;
  slotIndices: Array<{ dayIndex: number; slotIndex: number }>;
}

/** Данные одного занятия из модалки до привязки к слотам */
export interface LessonDataFromModal {
  date: string;
  startTime: string;
  duration: string;
  sportId?: number;
  sportType?: string;
  adults?: number;
  children?: number;
}
