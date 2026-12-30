/** Resposta padrao das listagens paginadas. */
export const paginated = (res, { items, total }, { page, limit }) =>
  res.json({ data: items, meta: { total, page, limit, pages: Math.ceil(total / limit) } });
