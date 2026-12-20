import { connectMongoDb } from './connection.js';
//Repositorios
import { UserRepository } from './Repos/userRepository.js';
import { ClassRepository } from './Repos/classRepository.js';
import { PasswordResetRateLimitRepository } from './Repos/PasswordResetRateLimit.js';
import { TaskRepository } from './Repos/taskRepository.js';
//Modelos
import User from './Models/userModel.js';
import Class from './Models/classModel.js';
import PasswordResetRateLimit from './Models/passwordResetRateLimitSchema.js';
import taskModel from './Models/taskModel.js';
export const repositories = {
  userRepo: UserRepository,
  classRepo: ClassRepository,
  passwordResetRateLimitRepo: PasswordResetRateLimitRepository,
  taskRepo: TaskRepository
};

export const models = {
  userModel: User,
  classModel: Class,
  passwordResetRateLimitModel: PasswordResetRateLimit,
  taskModel: taskModel
}
export default {
  db: connectMongoDb,
  repositories,
  models,
};
