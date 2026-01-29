export enum ExercisePhase {
  IDLE = 'IDLE',
  PREPARE = 'PREPARE',
  WORK = 'WORK',
  REST = 'REST',
  COMPLETED = 'COMPLETED',
}

export interface ExerciseSettings {
  workDuration: number;
  restDuration: number;
  cycles: number;
}
