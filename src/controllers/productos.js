const db = require('../config/db');

const getProductos = async (req, res) => {
  try {
    const { q } = req.query;
    let query = `
      SELECT p.*, c.nombre_categoria,
             CASE 
               WHEN c.activo = false THEN false
               WHEN EXISTS (
                 SELECT 1 FROM escandallo_recetas ri 
                 JOIN insumos i ON ri.id_insumo = i.id_insumo 
                 WHERE ri.id_producto = p.id_producto AND i.stock_actual <= i.stock_minimo
               ) THEN false
               ELSE p.activo
             END AS estado_efectivo
      FROM productos p
      JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE 1=1
    `;
    let params = [];
    
    if (q) {
      query += ` AND (CAST(p.id_producto AS TEXT) ILIKE $1 OR p.nombre_producto ILIKE $1 OR c.nombre_categoria ILIKE $1)`;
      params.push(`%${q}%`);
    }

    query += ' ORDER BY p.id_producto ASC;';
    const { rows } = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
};

const createProducto = async (req, res) => {
  try {
    const { nombre_producto, id_categoria, precio_base, descripcion } = req.body;

    const duplicadoCheck = await db.query(
      'SELECT id_producto FROM productos WHERE LOWER(TRIM(nombre_producto)) = LOWER(TRIM($1));',
      [nombre_producto]
    );

    if (duplicadoCheck.rows.length > 0) {
      return res.status(400).json({
        error: `Ya existe un producto registrado con el nombre "${nombre_producto}". Por favor, elija otro nombre o edite el existente.`
      });
    }

    const catCheck = await db.query('SELECT activo FROM categorias WHERE id_categoria = $1;', [id_categoria]);
    if (catCheck.rows.length === 0 || !catCheck.rows[0].activo) {
      return res.status(400).json({ error: 'No se puede asociar el producto a una categoría inactiva o inexistente.' });
    }

    const imagenUrl = req.file ? `/img/productos/${req.file.filename}` : null;

    const query = `
      INSERT INTO productos (nombre_producto, id_categoria, precio_base, descripcion, imagen_url)
      VALUES ($1, $2, $3, $4, $5) RETURNING *;
    `;
    const { rows } = await db.query(query, [
      nombre_producto,
      id_categoria,
      precio_base,
      descripcion || null,
      imagenUrl
    ]);
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error("Error al crear producto:", error);
    res.status(500).json({ error: 'Error al crear el producto' });
  }
};

const updateProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_producto, id_categoria, precio_base, descripcion } = req.body;

    const actualRes = await db.query('SELECT imagen_url FROM productos WHERE id_producto = $1;', [id]);
    if (actualRes.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    const duplicadoCheck = await db.query(
      'SELECT id_producto FROM productos WHERE LOWER(TRIM(nombre_producto)) = LOWER(TRIM($1)) AND id_producto != $2;',
      [nombre_producto, id]
    );

    if (duplicadoCheck.rows.length > 0) {
      return res.status(400).json({
        error: `Ya existe otro producto registrado con el nombre "${nombre_producto}".`
      });
    }

    const catCheck = await db.query('SELECT activo FROM categorias WHERE id_categoria = $1;', [id_categoria]);
    if (catCheck.rows.length === 0 || !catCheck.rows[0].activo) {
      return res.status(400).json({ error: 'La categoría seleccionada no está activa.' });
    }

    const imagenUrl = req.file
      ? `/img/productos/${req.file.filename}`
      : actualRes.rows[0].imagen_url;

    const query = `
      UPDATE productos
      SET nombre_producto = $1, id_categoria = $2, precio_base = $3, descripcion = $4, imagen_url = $5
      WHERE id_producto = $6 RETURNING *;
    `;
    const { rows } = await db.query(query, [
      nombre_producto,
      id_categoria,
      precio_base,
      descripcion || null,
      imagenUrl,
      id
    ]);
    res.json(rows[0]);
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    res.status(500).json({ error: 'Error al actualizar el producto' });
  }
};


const deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM productos WHERE id_producto = $1;', [id]);
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    res.status(500).json({ error: 'Error al eliminar el producto' });
  }
};

const getPedidosByProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT p.id_pedido, p.codigo_unico, p.fecha_pedido, p.estado_pedido, dp.cantidad
      FROM detalle_pedidos dp
      JOIN pedidos p ON dp.id_pedido = p.id_pedido
      WHERE dp.id_producto = $1
      ORDER BY p.fecha_pedido DESC;
    `;
    const { rows } = await db.query(query, [id]);
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener historial del producto:", error);
    res.status(500).json({ error: 'Error al obtener el historial del producto' });
  }
};

// NUEVO: Obtener solo productos activos y de categorías activas para el cliente
const getProductosPublicos = async (req, res) => {
  try {
    const query = `
      SELECT p.*, c.nombre_categoria 
      FROM productos p
      JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE c.activo = true 
        AND p.activo = true
        AND NOT EXISTS (
            SELECT 1 
            FROM escandallo_recetas ri 
            JOIN insumos i ON ri.id_insumo = i.id_insumo 
            WHERE ri.id_producto = p.id_producto 
              AND i.stock_actual <= i.stock_minimo
        )
      ORDER BY p.id_producto ASC;
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener productos públicos:", error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
};

module.exports = { getProductos, createProducto, updateProducto, deleteProducto, getPedidosByProducto, getProductosPublicos };