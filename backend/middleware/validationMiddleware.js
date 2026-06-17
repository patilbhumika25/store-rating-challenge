const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

const validateUser = (req, res, next) => {
  const { name, email, password, address } = req.body;
  const errors = [];

  // Validate Name (only if provided, e.g. on signup or creation)
  if (name !== undefined) {
    if (typeof name !== 'string' || name.length < 20 || name.length > 60) {
      errors.push('Name must be between 20 and 60 characters.');
    }
  }

  // Validate Email
  if (email !== undefined) {
    if (typeof email !== 'string' || !emailRegex.test(email)) {
      errors.push('Please provide a valid email address.');
    }
  }

  // Validate Password (only check on signup/creation or password update)
  if (password !== undefined) {
    if (typeof password !== 'string' || !passwordRegex.test(password)) {
      errors.push('Password must be 8-16 characters long, and include at least one uppercase letter and one special character.');
    }
  }

  // Validate Address
  if (address !== undefined) {
    if (typeof address !== 'string' || address.length > 400) {
      errors.push('Address cannot exceed 400 characters.');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validateStore = (req, res, next) => {
  const { name, email, address } = req.body;
  const errors = [];

  // Validate Store Name
  if (name !== undefined) {
    if (typeof name !== 'string' || name.length < 20 || name.length > 60) {
      errors.push('Store name must be between 20 and 60 characters.');
    }
  }

  // Validate Store Email
  if (email !== undefined) {
    if (typeof email !== 'string' || !emailRegex.test(email)) {
      errors.push('Store email must be a valid email address.');
    }
  }

  // Validate Store Address
  if (address !== undefined) {
    if (typeof address !== 'string' || address.length > 400) {
      errors.push('Store address cannot exceed 400 characters.');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateUser,
  validateStore
};
