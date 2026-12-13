export const DEPARTMENTS = [
  'Computer Science', 'Software Engineering', 'Information Technology',
  'Electrical Engineering', 'Business Administration', 'Mathematics',
  'Physics', 'Chemistry', 'Biology', 'Other',
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const MESSAGES = {
  fullName: 'Please enter your full name.',
  studentId: 'Please enter a valid student ID.',
  email: 'Please enter a valid email address.',
  department: 'Please select your department.',
}

export function normalizeValues(values) {
  return {
    fullName: (values.fullName || '').trim().replace(/\s+/g, ' '),
    studentId: (values.studentId || '').trim(),
    email: (values.email || '').trim().toLowerCase(),
    department: (values.department || '').trim(),
  }
}

// Each validator returns an error message, or '' when the value is valid.
export function validateField(name, rawValue) {
  const value = (rawValue || '').trim()
  switch (name) {
    case 'fullName':
      if (value.length < 3 || value.length > 80 || /^[\d\s]+$/.test(value)) return MESSAGES.fullName
      return ''
    case 'studentId':
      if (value.length < 4 || value.length > 30) return MESSAGES.studentId
      return ''
    case 'email':
      if (!value || value.length > 254 || !EMAIL_PATTERN.test(value)) return MESSAGES.email
      return ''
    case 'department':
      if (!DEPARTMENTS.includes(value)) return MESSAGES.department
      return ''
    default:
      return ''
  }
}

export function validateForm(values) {
  const errors = {}
  for (const name of ['fullName', 'studentId', 'email', 'department']) {
    const message = validateField(name, values[name])
    if (message) errors[name] = message
  }
  return errors
}
