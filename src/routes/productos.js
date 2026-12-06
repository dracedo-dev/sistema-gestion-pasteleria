const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const {
    getProductos,
    getProductosPublicos,
    createProducto,
    updateProducto,
    deleteProducto,
    getPedidosByProducto
} = require('../controllers/productos');

const carpetaProductos = path.join(__dirname, '../public/img/productos');
fs.mkdirSync(carpetaProductos, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, carpetaProductos);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
        const baseName = path
            .basename(file.originalname, path.extname(file.originalname))
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, '_')
            .replace(/_+/g, '_')
            .slice(0, 40) || 'producto';
        cb(null, `${baseName}_${Date.now()}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten archivos de imagen.'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5 MB máximo
});

const subirImagenProducto = (req, res, next) => {
    upload.single('imagen')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ error: err.message || 'Error al subir la imagen del producto.' });
        }
        next();
    });
};

router.get('/publicos', getProductosPublicos);
router.get('/', getProductos);
router.get('/:id/pedidos', getPedidosByProducto);
router.post('/', subirImagenProducto, createProducto);
router.put('/:id', subirImagenProducto, updateProducto);
router.delete('/:id', deleteProducto);

module.exports = router;
