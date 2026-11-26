
const express = require('express');
const router = express.Router();

const Product = require('../models/Product');
const authMiddleware = require('../middleware/authMiddleware');
router.use(authMiddleware);
// 1. CREATE PRODUCT
router.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 2. GET ALL PRODUCTS

// GET ALL PRODUCTS WITH SEARCH AND PAGINATION
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;

    // Pagination
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 5));
    const skip = (page - 1) * limit;

    // Search filter
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      filter.category = { $regex: category, $options: 'i' };
    }
    // CREATE MULTIPLE PRODUCTS
router.post('/bulk', async (req, res) => {
  try {
    const products = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: 'Please provide an array of products'
      });
    }

    const newProducts = await Product.insertMany(products);

    res.status(201).json({
      message: 'Products added successfully',
      count: newProducts.length,
      products: newProducts
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

    // Fetch products
    const products = await Product.find(filter)
  .sort({ createdAt: -1 });

    const totalProducts = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
      productsPerPage: limit,
      products
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. GET SINGLE PRODUCT

// PRODUCT STATISTICS (Aggregation)
router.get('/stats', async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalStock: { $sum: '$stock' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      statistics: stats
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ message: 'Invalid product ID' });
  }
});

// 4. UPDATE PRODUCT
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 5. DELETE PRODUCT
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(400).json({ message: 'Invalid product ID' });
  }
});
module.exports = router;
