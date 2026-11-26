
import { useEffect, useState } from 'react';
import axios from 'axios';

function Products({ token }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    stock: ''
  });

  const [editId, setEditId] = useState(null);

  const api = axios.create({
    baseURL: 'http://localhost:5000/api/products',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const fetchProducts = async () => {
    try {
      const response = await api.get('/');
      setProducts(response.data.products);
    } catch (error) {
      alert('Unable to load products');
    }
  };

  useEffect(() => {
  fetchProducts();
}, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock)
      };

      if (editId) {
        await api.put(`/${editId}`, data);
        alert('Product updated successfully!');
      } else {
        await api.post('/', data);
        alert('Product added successfully!');
      }

      setForm({
        name: '',
        category: '',
        price: '',
        description: '',
        stock: ''
      });

      setEditId(null);
      fetchProducts();

    } catch (error) {
      alert(error.response?.data?.message || 'Something went wrong');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      stock: product.stock
    });

    setEditId(product._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await api.delete(`/${id}`);
      alert('Product deleted successfully!');
      fetchProducts();
    } catch (error) {
      alert('Unable to delete product');
    }
  };

  return (
    <div className="products-container">
      <h1>Product Management</h1>

      <form className="product-form" onSubmit={handleSubmit}>
        <h2>{editId ? 'Update Product' : 'Add New Product'}</h2>

        <input name="name" placeholder="Product Name" value={form.name} onChange={handleChange} required />

        <input name="category" placeholder="Category" value={form.category} onChange={handleChange} required />

        <input name="price" type="number" min="0" placeholder="Price" value={form.price} onChange={handleChange} required />

        <input name="stock" type="number" min="0" placeholder="Stock" value={form.stock} onChange={handleChange} required />

        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />

        <button type="submit">
          {editId ? 'Update Product' : 'Add Product'}
        </button>

        {editId && (
          <button type="button" onClick={() => {
            setEditId(null);
            setForm({ name: '', category: '', price: '', description: '', stock: '' });
          }}>
            Cancel
          </button>
        )}
      </form>

      <h2>All Products ({products.length})</h2>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>Rs. {product.price.toLocaleString()}</td>
                <td>{product.stock}</td>
                <td>
                  <button onClick={() => handleEdit(product)}>Edit</button>
                  <button onClick={() => handleDelete(product._id)}>Delete</button>
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td colSpan="5">No products found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;
