const db = require('../config/db');

const getInsumos = async (req, res) => {
  try {
    const { q } = req.query;
    let query = 'SELECT * FROM insumos WHERE 1=1';
    const params = [];

    if (q) {
      query += ' AND (CAST(id_insumo AS TEXT) ILIKE $1 OR nombre_insumo ILIKE $1 OR unidad_medida ILIKE $1)';
      params.push(`%${q}%`);
    }

    query += ' ORDER BY id_insumo ASC;';
    const { rows } = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener insumos:', error);
    res.status(500).json({ error: 'Error al obtener los insumos' });
  }
};

const createInsumo = async (req, res) => {
  try {
    const { unidad_medida, stock_actual, stock_minimo, costo_unitario, es_topping } = req.body;
    const nombreLimpio = (req.body.nombre_insumo || '').trim();

    if (!nombreLimpio) {
      return res.status(400).json({ error: 'El nombre del insumo es obligatorio.' });
    }

    const existe = await db.query(
      'SELECT id_insumo FROM insumos WHERE LOWER(TRIM(nombre_insumo)) = LOWER($1) LIMIT 1;',
      [nombreLimpio]
    );

    if (existe.rows.length > 0) {
      return res.status(409).json({
        error: `Ya existe un insumo registrado con el nombre "${nombreLimpio}".`
      });
    }

    const query = `
      INSERT INTO insumos (nombre_insumo, unidad_medida, stock_actual, stock_minimo, costo_unitario, es_topping)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const values = [
      nombreLimpio,
      (unidad_medida || '').trim(),
      stock_actual,
      stock_minimo,
      costo_unitario,
      Boolean(es_topping)
    ];

    const result = await db.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'Ya existe un insumo registrado con ese nombre.'
      });
    }
    console.error('Error al crear insumo:', error);
    res.status(500).json({ error: 'Error al crear el insumo' });
  }
};

const updateInsumo = async (req, res) => {
  try {
    const { id } = req.params;
    const { unidad_medida, stock_actual, stock_minimo, costo_unitario, es_topping } = req.body;
    const nombreLimpio = (req.body.nombre_insumo || '').trim();

    if (!nombreLimpio) {
      return res.status(400).json({ error: 'El nombre del insumo es obligatorio.' });
    }

    const existe = await db.query(
      'SELECT id_insumo FROM insumos WHERE LOWER(TRIM(nombre_insumo)) = LOWER($1) AND id_insumo <> $2 LIMIT 1;',
      [nombreLimpio, id]
    );

    if (existe.rows.length > 0) {
      return res.status(409).json({
        error: `Ya existe otro insumo registrado con el nombre "${nombreLimpio}".`
      });
    }

    const query = `
      UPDATE insumos
      SET nombre_insumo = $1, unidad_medida = $2, stock_actual = $3, stock_minimo = $4, costo_unitario = $5, es_topping = $6
      WHERE id_insumo = $7
      RETURNING *;
    `;

    const values = [
      nombreLimpio,
      (unidad_medida || '').trim(),
      stock_actual,
      stock_minimo,
      costo_unitario,
      Boolean(es_topping),
      id
    ];

    const result = await db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Insumo no encontrado.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'Ya existe otro insumo registrado con ese nombre.'
      });
    }
    console.error('Error al actualizar insumo:', error);
    res.status(500).json({ error: 'Error al actualizar el insumo' });
  }
};

const deleteInsumo = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM insumos WHERE id_insumo = $1 RETURNING id_insumo;', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Insumo no encontrado.' });
    }

    res.json({ message: 'Insumo eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar insumo:', error);
    res.status(500).json({
      error: 'No se puede eliminar el insumo porque está siendo utilizado en una receta (escandallo).'
    });
  }
};

const obtenerToppings = async (req, res) => {
  try {
    const query = `
      SELECT id_insumo, nombre_insumo, stock_actual
      FROM insumos
      WHERE es_topping = true
      ORDER BY nombre_insumo ASC;
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener toppings:', err);
    res.status(500).json({ error: 'Error en el servidor al obtener toppings' });
  }
};

module.exports = {
  getInsumos,
  createInsumo,
  updateInsumo,
  deleteInsumo,
  obtenerToppings
};
