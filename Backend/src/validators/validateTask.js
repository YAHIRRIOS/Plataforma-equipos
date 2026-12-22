import { body, param } from 'express-validator';
import { handleValidationErrors } from './handleValidationErrors.js';

const FORBIDDEN_TASK_FIELDS = ['_id', 'class', 'created_by', 'comments', 'submissions', 'created_at', 'updated_at'];

const rejectForbiddenFields = (req, res, next) => {
  const forbiddenPresent = FORBIDDEN_TASK_FIELDS.filter(
    (field) => Object.prototype.hasOwnProperty.call(req.body || {}, field)
  );

  if (forbiddenPresent.length > 0) {
    return res.status(400).json({
      errors: forbiddenPresent.map((field) => ({
        field,
        message: `El campo '${field}' no está permitido`
      }))
    });
  }

  next();
};

export const validateTask = [
  rejectForbiddenFields,

  param('classId')
    .isMongoId().withMessage('El ID de la clase no es válido'),

  body('title')
    .isString().withMessage('El título debe ser una cadena de texto')
    .bail()
    .trim()
    .notEmpty().withMessage('El título de la tarea es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El título debe tener entre 3 y 100 caracteres')
    .matches(/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s.,_:;¡!¿?()-]+$/).withMessage('El título contiene caracteres no permitidos')
    .escape(),

  body('description')
    .optional()
    .isString().withMessage('La descripción debe ser una cadena de texto')
    .bail()
    .trim()
    .isLength({ max: 1000 }).withMessage('La descripción no puede superar los 1000 caracteres')
    .escape(),

  body('due_date')
    .notEmpty().withMessage('La fecha de entrega es obligatoria')
    .bail()
    .isISO8601().withMessage('La fecha de entrega debe tener un formato de fecha válido (ISO 8601)')
    .bail()
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('La fecha de entrega debe ser una fecha futura');
      }
      return true;
    }),

  body('files')
    .optional()
    .isArray({ max: 5 }).withMessage('Los archivos deben ser un arreglo con un máximo de 5 elementos'),

  body('files.*')
    .isString().withMessage('Cada archivo debe ser una cadena de texto (URL o ruta válida)')
    .bail()
    .trim()
    .notEmpty().withMessage('Las rutas o URLs de los archivos no pueden estar vacías'),

  body('is_closed')
    .optional()
    .isBoolean().withMessage('is_closed debe ser true o false'),

  handleValidationErrors
];

export const validateClassParam = [
  param('classId')
    .isMongoId().withMessage('El ID de la clase no es válido'),

  handleValidationErrors
];

export const validateSubmitTask = [
  param('classId')
    .isMongoId().withMessage('El ID de la clase no es válido'),

  param('taskId')
    .isMongoId().withMessage('El ID de la tarea no es válido'),

  handleValidationErrors
];

export const validateSubmissionParams = [
  param('classId')
    .isMongoId().withMessage('El ID de la clase no es válido'),

  param('taskId')
    .isMongoId().withMessage('El ID de la tarea no es válido'),

  param('studentId')
    .isMongoId().withMessage('El ID del estudiante no es válido'),

  handleValidationErrors
];

export const validateGradeSubmission = [
  param('classId')
    .isMongoId().withMessage('El ID de la clase no es válido'),

  param('taskId')
    .isMongoId().withMessage('El ID de la tarea no es válido'),

  param('studentId')
    .isMongoId().withMessage('El ID del estudiante no es válido'),

  body('grade')
    .exists({ values: 'null' }).withMessage('La calificación es obligatoria')
    .bail()
    .custom((value) => typeof value !== 'boolean').withMessage('La calificación debe ser un número entre 0 y 100')
    .bail()
    .isFloat({ min: 0, max: 100 }).withMessage('La calificación debe ser un número entre 0 y 100'),

  handleValidationErrors
];
