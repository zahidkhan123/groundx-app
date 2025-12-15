import Joi from 'joi';

// Login validation schema
export const loginSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required',
    }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

// Signup validation schema
export const signupSchema = Joi.object({
  fullName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must not exceed 50 characters',
    'string.empty': 'Full name is required',
    'any.required': 'Full name is required',
  }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required',
    }),
  phoneNumber: Joi.string()
    .pattern(/^\+?[0-9]{10,15}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please enter a valid phone number (10-15 digits)',
      'string.empty': 'Phone number is required',
      'any.required': 'Phone number is required',
    }),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'string.empty': 'Password is required',
      'any.required': 'Password is required',
    }),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
    'string.empty': 'Please confirm your password',
    'any.required': 'Please confirm your password',
  }),
  country: Joi.string().min(2).required().messages({
    'string.min': 'Country must be at least 2 characters',
    'string.empty': 'Country is required',
    'any.required': 'Country is required',
  }),
  state: Joi.string().min(2).required().messages({
    'string.min': 'State must be at least 2 characters',
    'string.empty': 'State is required',
    'any.required': 'State is required',
  }),
  city: Joi.string().min(2).required().messages({
    'string.min': 'City must be at least 2 characters',
    'string.empty': 'City is required',
    'any.required': 'City is required',
  }),
  role: Joi.string()
    .valid(
      'Player',
      'Team Owner',
      'Ground Owner',
      'Umpire',
      'Tournament Organizer',
      'Coach',
      'Commentator',
    )
    .required()
    .messages({
      'any.only': 'Please select a valid role',
      'any.required': 'Role is required',
    }),
  gender: Joi.string().valid('Male', 'Female', 'Other').required().messages({
    'any.only': 'Please select a valid gender',
    'any.required': 'Gender is required',
  }),
  favoriteSports: Joi.array().min(1).required().messages({
    'array.min': 'Please select at least one favorite sport',
    'any.required': 'Please select at least one favorite sport',
  }),
});

// Forgot password validation schema
export const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required',
    }),
});

// Reset password validation schema
export const resetPasswordSchema = Joi.object({
  newPassword: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'string.empty': 'Password is required',
      'any.required': 'Password is required',
    }),
  confirmPassword: Joi.string()
    .valid(Joi.ref('newPassword'))
    .required()
    .messages({
      'any.only': 'Passwords do not match',
      'string.empty': 'Please confirm your password',
      'any.required': 'Please confirm your password',
    }),
});

// OTP validation schema
export const otpSchema = Joi.object({
  otp: Joi.string().length(4).pattern(/^\d+$/).required().messages({
    'string.length': 'OTP must be 4 digits',
    'string.pattern.base': 'OTP must contain only numbers',
    'string.empty': 'OTP is required',
    'any.required': 'OTP is required',
  }),
});

// Validation helper function
export const validate = (schema: Joi.ObjectSchema, data: any) => {
  const { error } = schema.validate(data, {
    abortEarly: false,
    allowUnknown: true, // Allow unknown fields to pass through (backend will validate)
    stripUnknown: false, // Don't strip unknown fields
  });
  if (error) {
    const errors: { [key: string]: string } = {};
    error.details.forEach(detail => {
      if (detail.path.length > 0) {
        errors[detail.path[0] as string] = detail.message;
      }
    });
    return { isValid: false, errors };
  }
  return { isValid: true, errors: {} };
};
