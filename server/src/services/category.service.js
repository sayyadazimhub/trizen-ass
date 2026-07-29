import ServiceCategory from '../models/ServiceCategory.js';

export const getCategories = async (activeOnly = true) => {
  const filter = activeOnly ? { isActive: true } : {};
  return ServiceCategory.find(filter).sort({ name: 1 });
};

export const createCategory = async (data) => {
  const existing = await ServiceCategory.findOne({ name: data.name });
  if (existing) {
    const err = new Error('Category already exists');
    err.statusCode = 409;
    throw err;
  }
  return ServiceCategory.create(data);
};

export const updateCategory = async (id, data) => {
  const category = await ServiceCategory.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }
  return category;
};

export const deleteCategory = async (id) => {
  const category = await ServiceCategory.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }
  return category;
};

export const hardDeleteCategory = async (id) => {
  const category = await ServiceCategory.findByIdAndDelete(id);
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }
  return category;
};
