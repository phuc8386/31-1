// API URL
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// Biến lưu trữ dữ liệu toàn bộ
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let sortBy = 'none'; // 'price', 'title', 'none'
let sortOrder = 'asc'; // 'asc', 'desc'

/**
 * Hàm getall - Lấy tất cả sản phẩm từ API
 * @returns {Promise<Array>} Danh sách tất cả sản phẩm
 */
async function getall() {
  try {
    const response = await fetch(API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Dữ liệu sản phẩm:', data);
    
    return data;
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu:', error);
    throw error;
  }
}

/**
 * Hàm renderProducts - Hiển thị sản phẩm lên giao diện dạng bảng
 * @param {Array} products - Mảng sản phẩm
 */
function renderProducts(products) {
  const productsContainer = document.getElementById('products');
  const loadingDiv = document.getElementById('loading');
  const errorDiv = document.getElementById('error');
  const table = document.getElementById('productsTable');

  // Ẩn loading
  loadingDiv.style.display = 'none';
  errorDiv.style.display = 'none';

  if (!products || products.length === 0) {
    productsContainer.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px;">Không có sản phẩm</td></tr>';
    table.style.display = 'none';
    return;
  }

  allProducts = products;
  filteredProducts = [...products];
  currentPage = 1;
  
  renderTable();
}

/**
 * Hàm renderTable - Render bảng sản phẩm với phân trang
 */
function renderTable() {
  const productsContainer = document.getElementById('products');
  const table = document.getElementById('productsTable');
  const pagination = document.getElementById('pagination');

  // Áp dụng sắp xếp
  let displayProducts = [...filteredProducts];
  if (sortBy === 'price') {
    displayProducts.sort((a, b) => sortOrder === 'asc' ? a.price - b.price : b.price - a.price);
  } else if (sortBy === 'title') {
    displayProducts.sort((a, b) => sortOrder === 'asc' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
  }

  // Tính toán phân trang
  const totalPages = Math.ceil(displayProducts.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedProducts = displayProducts.slice(startIndex, endIndex);

  const placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22%3E%3Crect fill=%22%23f0f0f0%22 width=%2280%22 height=%2280%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2212%22 fill=%22%23999%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3ENo Image%3C/text%3E%3C/svg%3E';

  // Tạo HTML cho các hàng
  const rowsHTML = paginatedProducts.map(product => `
    <tr>
      <td class="product-id">${product.id}</td>
      <td>
        <img src="${product.images && product.images[0] ? product.images[0] : placeholderSvg}" 
             alt="${product.title}" 
             class="product-image-small"
             onerror="this.src='${placeholderSvg}'">
      </td>
      <td class="product-title-cell">${product.title}</td>
      <td class="product-category-cell">${product.category?.name || 'N/A'}</td>
      <td class="product-price-cell">$${product.price}</td>
    </tr>
  `).join('');

  productsContainer.innerHTML = rowsHTML;
  table.style.display = 'table';

  // Render pagination
  let paginationHTML = '';
  if (currentPage > 1) {
    paginationHTML += `<button onclick="goToPage(1)">« Đầu</button>`;
    paginationHTML += `<button onclick="goToPage(${currentPage - 1})">‹ Trước</button>`;
  }

  for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
    if (i === currentPage) {
      paginationHTML += `<span class="active">${i}</span>`;
    } else {
      paginationHTML += `<button onclick="goToPage(${i})">${i}</button>`;
    }
  }

  if (currentPage < totalPages) {
    paginationHTML += `<button onclick="goToPage(${currentPage + 1})">Sau ›</button>`;
    paginationHTML += `<button onclick="goToPage(${totalPages})">Cuối »</button>`;
  }

  pagination.innerHTML = paginationHTML;
}

/**
 * Hàm filterProducts - Lọc sản phẩm theo từ khóa
 */
function filterProducts() {
  const searchValue = document.getElementById('searchInput').value.toLowerCase();
  filteredProducts = allProducts.filter(product => 
    product.title.toLowerCase().includes(searchValue)
  );
  currentPage = 1;
  renderTable();
}

/**
 * Hàm goToPage - Chuyển đến trang
 */
function goToPage(page) {
  currentPage = page;
  renderTable();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Hàm changePage - Thay đổi kích thước trang
 */
function changePage() {
  pageSize = parseInt(document.getElementById('pageSize').value);
  currentPage = 1;
  renderTable();
}

/**
 * Hàm sortByPrice - Sắp xếp theo giá
 */
function sortByPrice() {
  if (sortBy === 'price' && sortOrder === 'asc') {
    sortOrder = 'desc';
  } else {
    sortBy = 'price';
    sortOrder = 'asc';
  }
  currentPage = 1;
  renderTable();
}

/**
 * Hàm sortByTitle - Sắp xếp theo tiêu đề
 */
function sortByTitle() {
  if (sortBy === 'title' && sortOrder === 'asc') {
    sortOrder = 'desc';
  } else {
    sortBy = 'title';
    sortOrder = 'asc';
  }
  currentPage = 1;
  renderTable();
}

/**
 * Hàm loadProducts - Tải sản phẩm từ API và hiển thị
 */
async function loadProducts() {
  const loadingDiv = document.getElementById('loading');
  const errorDiv = document.getElementById('error');
  
  try {
    loadingDiv.style.display = 'flex';
    errorDiv.style.display = 'none';
    
    const products = await getall();
    renderProducts(products);
  } catch (error) {
    console.error('Lỗi:', error);
    loadingDiv.style.display = 'none';
    errorDiv.style.display = 'block';
  }
}

// Tự động tải sản phẩm khi trang được tải
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadProducts);
} else {
  loadProducts();
}

// Export để sử dụng trong Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { getall, renderProducts, loadProducts };
}
