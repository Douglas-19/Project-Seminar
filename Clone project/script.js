// Product data
const products = [
  {
    name: "Relaxed Linen Shirt",
    price: 1299,
    image: "linenshirt.jpg"
  },
  {
    name: "Everyday T-Shirt",
    price: 499,
    image: "everyday.jpg"
  },
  {
    name: "Tailored Trousers",
    price: 1899,
    image: "tailored.jpg"
  },
  {
    name: "Lightweight Jacket",
    price: 2499,
    image: "jacket.jpg"
  },
  {
    name: "Casual Dress",
    price: 1599,
    image: "casualdress.jpg"
  },
  {
    name: "Sneaker Lite",
    price: 2199,
    image: "sneakers.jpg"
  }
];

// Get grid
const grid = document.getElementById("productGrid");

// Display products
function displayProducts() {
  grid.innerHTML = "";

  products.forEach((product, index) => {
    grid.innerHTML += `
      <div class="product-card">
        <img src="${product.image}">
        <h3>${product.name}</h3>
        <p class="price">₹${product.price}</p>
        <button onclick="addToCart(${index})">Add to Cart</button>
      </div>
    `;
  });
}

// Cart
let cart = [];

function addToCart(index) {
  cart.push(products[index]);
  console.log(cart);
  alert("Added to cart!");
}

// Run
displayProducts();


// Hero slider (keep your feature working)
const images = [
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1400",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1400",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400"
];

let index = 0;
const hero = document.querySelector('.hero');

setInterval(() => {
  index = (index + 1) % images.length;
  hero.style.backgroundImage = `url(${images[index]})`;
}, 4000);