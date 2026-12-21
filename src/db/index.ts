// src/db/index.ts
import Dexie from 'dexie';
import type { 
  Exercise, Program, TrainingSession, WorkoutTemplate,
  UserProfile, WeightEntry, BodyMeasurement,
  OneRMRecord, PeriodizationSettings, PeriodizationMode, BlockType, WeekType
} from '../types';

class FitnessDatabase extends Dexie {
  exercises!: Dexie.Table<Exercise, number>;
  programs!: Dexie.Table<Program, number>;
  trainingSessions!: Dexie.Table<TrainingSession, number>;
  workoutTemplates!: Dexie.Table<WorkoutTemplate, number>;
  userProfile!: Dexie.Table<UserProfile, number>;
  weightEntries!: Dexie.Table<WeightEntry, number>;
  bodyMeasurements!: Dexie.Table<BodyMeasurement, number>;
  oneRMRecords!: Dexie.Table<OneRMRecord, number>;
  periodizationSettings!: Dexie.Table<PeriodizationSettings, number>;

  constructor() {
    super('FitnessAppDB');

    this.version(4).stores({
      exercises: '++id, name, targetMuscle, biomechanics, equipment',
      programs: '++id, name, order, createdAt',
      trainingSessions: '++id, date, programId, workoutId, createdAt',
      workoutTemplates: '++id, name, programId, order, createdAt',
      userProfile: '++id',
      weightEntries: '++id, date, createdAt',
      bodyMeasurements: '++id, date, createdAt',
      oneRMRecords: '++id, exerciseId, date, createdAt',
      periodizationSettings: '++id'
    });
  }
}

export const db = new FitnessDatabase();

export const exerciseService = {
  async getAll() { return await db.exercises.toArray(); },
  async add(exercise: Omit<Exercise, 'id'>) { return await db.exercises.add(exercise); }
};

export const programService = {
  async getAll() { return await db.programs.toArray(); },
  async getById(id: number) { return await db.programs.get(id); },
  async add(program: Omit<Program, 'id'>) { return await db.programs.add(program); },
  async update(id: number, changes: Partial<Program>) { return await db.programs.update(id, changes); },
  async delete(id: number) { return await db.programs.delete(id); }
};

export const sessionService = {
  async getAll() { return await db.trainingSessions.toArray(); },
  async add(session: Omit<TrainingSession, 'id'>) { return await db.trainingSessions.add(session); },
  async delete(id: number) { return await db.trainingSessions.delete(id); }
};

export const workoutTemplateService = {
  async getAll() { return await db.workoutTemplates.toArray(); },
  async getById(id: number) { return await db.workoutTemplates.get(id); },
  async add(workout: Omit<WorkoutTemplate, 'id'>) { return await db.workoutTemplates.add(workout); },
  async update(id: number, changes: Partial<WorkoutTemplate>) { return await db.workoutTemplates.update(id, changes); },
  async delete(id: number) { return await db.workoutTemplates.delete(id); },
  async getByProgram(programId: number) { 
    return await db.workoutTemplates.where('programId').equals(programId).toArray(); 
  }
};

// Сервисы для профиля
export const profileService = {
  async getProfile() {
    return await db.userProfile.toCollection().first();
  },
  async saveProfile(profile: Omit<UserProfile, 'id'>) {
    const existing = await this.getProfile();
    if (existing) {
      await db.userProfile.update(existing.id!, { ...profile, updatedAt: new Date().toISOString() });
      return existing.id!;
    } else {
      return await db.userProfile.add(profile);
    }
  }
};

export const weightService = {
  async getAll() {
    return await db.weightEntries.orderBy('date').toArray();
  },
  async add(entry: Omit<WeightEntry, 'id'>) {
    return await db.weightEntries.add(entry);
  },
  async delete(id: number) {
    return await db.weightEntries.delete(id);
  }
};

export const measurementService = {
  async getAll() {
    return await db.bodyMeasurements.orderBy('date').toArray();
  },
  async add(measurement: Omit<BodyMeasurement, 'id'>) {
    return await db.bodyMeasurements.add(measurement);
  },
  async delete(id: number) {
    return await db.bodyMeasurements.delete(id);
  }
};

export const oneRMService = {
  async getAll() { return await db.oneRMRecords.toArray(); },
  async getByExercise(exerciseId: number) { 
    return await db.oneRMRecords.where('exerciseId').equals(exerciseId).sortBy('date'); 
  },
  async getLatestByExercise(exerciseId: number) { 
    const records = await this.getByExercise(exerciseId);
    return records.length > 0 ? records[records.length - 1] : null;
  },
  async add(record: Omit<OneRMRecord, 'id'>) { 
    const id = await db.oneRMRecords.add(record);
    // Обновляем personalRecord в упражнении
    await db.exercises.update(record.exerciseId, { personalRecord: record.weight });
    return id;
  },
  async updatePersonalRecord(exerciseId: number, weight: number) {
    await db.exercises.update(exerciseId, { personalRecord: weight });
    await db.oneRMRecords.add({
      exerciseId,
      weight,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    });
  },
  // Получить все упражнения с рекордами
  async getAllWithRecords() {
    const exercises = await db.exercises.toArray();
    return exercises.filter(ex => ex.personalRecord && ex.personalRecord > 0);
  }
};

export const periodizationService = {
  async getSettings(): Promise<PeriodizationSettings | undefined> { 
    return await db.periodizationSettings.toCollection().first(); 
  },
  async saveSettings(settings: Omit<PeriodizationSettings, 'id'>) {
    const existing = await this.getSettings();
    if (existing) {
      await db.periodizationSettings.update(existing.id!, settings);
      return existing.id!;
    } else {
      return await db.periodizationSettings.add(settings);
    }
  },
  // Получить множитель интенсивности для текущего режима
  getIntensityMultiplier(settings: PeriodizationSettings): number {
    if (settings.mode === 'wave') {
      const multipliers: Record<WeekType, number> = {
        light: 0.8, medium: 1, heavy: 1.15, deload: 0.6
      };
      return multipliers[settings.currentWeekType];
    }
    if (settings.mode === 'block') {
      const multipliers: Record<BlockType, number> = {
        hypertrophy: 0.75, strength: 0.85, peak: 1.0, deload: 0.6
      };
      return multipliers[settings.currentBlock];
    }
    return 1;
  }
};