// Arquivo: app.js (v2.2 - Com Lógica de Pagamento)

document.addEventListener("DOMContentLoaded", () => {
  
  const db = {
    getCart: () => JSON.parse(localStorage.getItem("pangolesCart")) || [],
    saveCart: (cart) => {
      localStorage.setItem("pangolesCart", JSON.stringify(cart));
      updateCartBadge();
    },
    getUsers: () => JSON.parse(localStorage.getItem("pangolesUsers")) || [],
    saveUsers: (users) => {
      localStorage.setItem("pangolesUsers", JSON.stringify(users));
    },
    loginUser: (user) => {
      localStorage.setItem("currentUser", JSON.stringify(user)); 
      updateNavbar();
    },
    logoutUser: () => {
      localStorage.removeItem("currentUser");
      updateNavbar();
    },
    getCurrentUser: () => {
      return JSON.parse(localStorage.getItem("currentUser")); 
    },
    setSelectedProduct: (id) => {
      localStorage.setItem("selectedProductId", id);
    },
    getSelectedProduct: () => localStorage.getItem("selectedProductId"),
    getProducts: () => produtos 
  };

  
  const updateCartBadge = () => {
    const cart = db.getCart();
    const totalItems = cart.reduce((total, item) => total + item.quantidade, 0); 
    document.querySelectorAll(".cart-badge").forEach(badge => {
      if (totalItems > 0) {
        badge.textContent = totalItems;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    });
  };
  
  const updateNavbar = () => {
    const currentUser = db.getCurrentUser(); 
    const loginNavItem = document.getElementById("login-nav-item");
    const accountNavItem = document.getElementById("account-nav-item");
    const accountLink = document.getElementById("navbarDropdown"); 

    if (currentUser && accountLink) {
      if (loginNavItem) loginNavItem.style.display = 'none';
      if (accountNavItem) accountNavItem.style.display = 'block';
      const firstName = currentUser.name.split(' ')[0]; 
      accountLink.textContent = `Olá, ${firstName}`;
    } else {
      if (loginNavItem) loginNavItem.style.display = 'block';
      if (accountNavItem) accountNavItem.style.display = 'none';
      if (accountLink) accountLink.textContent = "Minha Conta"; 
    }
  };
  
  const setupLogout = () => {
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        db.logoutUser();
        alert("Você saiu da sua conta.");
        window.location.href = "index.html";
      });
    }
  };

  
  const addToCart = (productId, quantity = 1) => {
    const cart = db.getCart();
    const product = db.getProducts().find(p => p.id === productId); 
    if (!product) return; 
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
      existingItem.quantidade += quantity;
    } else {
      cart.push({ ...product, quantidade: quantity });
    }
    db.saveCart(cart); 
    alert(`${product.nome} foi adicionado ao carrinho!`);
  };

  const renderProducts = (containerId, limit = null) => {
    const container = document.getElementById(containerId);
    if (!container) return; 
    const productList = limit ? db.getProducts().slice(0, limit) : db.getProducts();
    container.innerHTML = ""; 
    productList.forEach(product => {
      const cardHTML = `
        <div class="col">
          <div class="card h-100 product-card">
            <a href="detalhe.html" class="product-link" data-id="${product.id}">
              <img src="${product.imagem}" class="card-img-top" alt="${product.nome}">
            </a>
            <div class="card-body text-center d-flex flex-column">
              <a href="detalhe.html" class="product-link text-decoration-none" data-id="${product.id}">
                <h5 class="card-title fw-bold">${product.nome}</h5>
              </a>
              <p class="text-muted fs-5">R$ ${product.preco.toFixed(2).replace('.', ',')}</p>
              <button class="btn btn-outline-primary mt-auto add-to-cart-btn" data-id="${product.id}">
                Adicionar ao carrinho
              </button>
            </div>
          </div>
        </div>
      `;
      container.innerHTML += cardHTML;
    });
    container.querySelectorAll('.product-link').forEach(link => {
      link.addEventListener('click', (event) => {
        const productId = parseInt(event.currentTarget.dataset.id);
        db.setSelectedProduct(productId);
      });
    });
    container.querySelectorAll('.add-to-cart-btn').forEach(button => {
      button.addEventListener('click', (event) => {
        const productId = parseInt(event.target.dataset.id);
        addToCart(productId);
      });
    });
  };

  const renderProductDetails = () => {
    const container = document.getElementById("product-detail-container");
    const title = document.getElementById("product-detail-name");
    if (!container || !title) return; 
    const productId = parseInt(db.getSelectedProduct());
    if (!productId) return;
    const product = db.getProducts().find(p => p.id === productId);
    if (!product) return;
    title.textContent = product.nome;
    container.innerHTML = `
      <div class="col-lg-6">
        <img src="${product.imagem}" alt="${product.nome}" class="details-image">
      </div>
      <div class="col-lg-6">
        <h2 class="fw-bold">${product.nome}</h2>
        <p class="display-6 text-primary fw-bold">R$ ${product.preco.toFixed(2).replace('.', ',')}</p>
        <p class="lead text-muted">Esta é uma descrição elegante do produto. Perfeito para qualquer ocasião, combinando estilo e funcionalidade com um design clean e moderno.</p>
        <hr class="my-4">
        <div class="d-flex align-items-center mb-3">
          <label for="quantity" class="form-label me-3 mb-0">Quantidade:</label>
          <input type="number" class="form-control" id="quantity-input" value="1" min="1" style="width: 100px;">
        </div>
        <button class="btn btn-primary btn-lg w-100" id="detail-add-to-cart-btn">
          Adicionar ao Carrinho
        </button>
      </div>
    `;
    document.getElementById("detail-add-to-cart-btn").addEventListener("click", () => {
      const quantity = parseInt(document.getElementById("quantity-input").value);
      addToCart(product.id, quantity);
    });
  };

  
  const renderCartPage = () => {
    const cartTableBody = document.getElementById("cart-table-body");
    const cartSummary = document.getElementById("cart-summary");
    if (!cartTableBody || !cartSummary) return; 
    const cart = db.getCart();
    cartTableBody.innerHTML = "";
    if (cart.length === 0) {
      cartTableBody.innerHTML = '<tr><td colspan="6" class="text-center">Seu carrinho está vazio.</td></tr>';
      cartSummary.innerHTML = '<h4 class="fw-bold mb-3">Resumo</h4><p>Nenhum item no carrinho.</p>';
      return;
    }
    let subtotal = 0;
    cart.forEach(item => {
      const itemTotal = item.preco * item.quantidade;
      subtotal += itemTotal;
      const rowHTML = `
        <tr>
          <td><img src="${item.imagem}" alt="${item.nome}"></td>
          <td><a href="detalhe.html" class="product-link fw-bold" data-id="${item.id}">${item.nome}</a></td>
          <td>R$ ${item.preco.toFixed(2).replace('.', ',')}</td>
          <td>
            <div class="input-group input-group-sm" style="width: 100px;">
              <button class="btn btn-outline-secondary btn-decrease" data-id="${item.id}" type="button">-</button>
              <input type="text" class="form-control text-center" value="${item.quantidade}" readonly>
              <button class="btn btn-outline-secondary btn-increase" data-id="${item.id}" type="button">+</button>
            </div>
          </td>
          <td class="fw-bold">R$ ${itemTotal.toFixed(2).replace('.', ',')}</td>
          <td>
            <button class="btn btn-sm btn-outline-danger btn-remove" data-id="${item.id}" title="Remover"><i class="bi bi-trash-fill"></i></button>
          </td>
        </tr>
      `;
      cartTableBody.innerHTML += rowHTML;
    });
    const frete = subtotal > 199.00 ? 0 : 30.00;
    const total = subtotal + frete;
    cartSummary.innerHTML = `
      <h4 class="fw-bold mb-3">Resumo do Pedido</h4>
      <ul class="list-group list-group-flush">
        <li class="list-group-item d-flex justify-content-between">
          <span>Subtotal</span>
          <strong>R$ ${subtotal.toFixed(2).replace('.', ',')}</strong>
        </li>
        <li class="list-group-item d-flex justify-content-between">
          <span>Frete</span>
          <strong>${frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2).replace('.', ',')}`}</strong>
        </li>
        <li class="list-group-item d-flex justify-content-between fs-5 fw-bold">
          <span>Total</span>
          <span>R$ ${total.toFixed(2).replace('.', ',')}</span>
        </li>
      </ul>
      <hr class="my-4">
      
      <a href="#" class="btn btn-primary btn-lg w-100" id="checkout-btn">
        Finalizar Compra
      </a>
    `;
    cartTableBody.querySelectorAll('.btn-increase').forEach(btn => btn.addEventListener('click', e => changeQuantity(parseInt(e.currentTarget.dataset.id), 1)));
    cartTableBody.querySelectorAll('.btn-decrease').forEach(btn => btn.addEventListener('click', e => changeQuantity(parseInt(e.currentTarget.dataset.id), -1)));
    cartTableBody.querySelectorAll('.btn-remove').forEach(btn => btn.addEventListener('click', e => removeFromCart(parseInt(e.currentTarget.dataset.id))));
    cartTableBody.querySelectorAll('.product-link').forEach(link => link.addEventListener('click', e => db.setSelectedProduct(parseInt(e.currentTarget.dataset.id))));
  };

  const changeQuantity = (productId, amount) => {
    const cart = db.getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.quantidade += amount;
      if (item.quantidade <= 0) {
        removeFromCart(productId);
      } else {
        db.saveCart(cart);
        renderCartPage();
      }
    }
  };

  const removeFromCart = (productId) => {
    let cart = db.getCart();
    cart = cart.filter(item => item.id !== productId);
    db.saveCart(cart);
    renderCartPage();
  };

  const setupCheckoutButton = () => {
    const cartSummary = document.getElementById("cart-summary");
    if (cartSummary) {
      cartSummary.addEventListener('click', (e) => {
        if (e.target.id === 'checkout-btn') {
          e.preventDefault(); 
          
          if (db.getCurrentUser()) {
            window.location.href = 'pagamento.html';
          } else {
            alert('Você precisa fazer login para continuar.');
            localStorage.setItem('loginRedirect', 'pagamento.html'); 
            window.location.href = 'login.html';
          }
        }
      });
    }
  };
  
  const renderPaymentPage = () => {
    const paymentSummary = document.getElementById("payment-summary");
    if (!paymentSummary) return; 

    if (!db.getCurrentUser()) {
      alert("Acesso negado. Por favor, faça o login.");
      window.location.href = 'login.html';
      return;
    }

    const cart = db.getCart();
    if (cart.length === 0) {
      paymentSummary.innerHTML = '<h4 class="fw-bold mb-3">Resumo</h4><p>Seu carrinho está vazio.</p>';
      return;
    }
    
    let subtotal = 0;
    let itemHTML = '<ul class="list-group list-group-flush">'; 
    
    cart.forEach(item => {
      const itemTotal = item.preco * item.quantidade;
      subtotal += itemTotal;
      itemHTML += `
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <div>
            <small class="fw-bold">${item.nome} (x${item.quantidade})</small>
          </div>
          <small class="text-muted">R$ ${itemTotal.toFixed(2).replace('.', ',')}</small>
        </li>
      `;
    });
    itemHTML += '</ul><hr>';
    
    const frete = subtotal > 199.00 ? 0 : 30.00;
    const total = subtotal + frete;

    paymentSummary.innerHTML = `
      <h4 class="fw-bold mb-3">Resumo do Pedido</h4>
      ${itemHTML}
      <ul class="list-group list-group-flush">
        <li class="list-group-item d-flex justify-content-between">
          <span>Subtotal</span>
          <strong>R$ ${subtotal.toFixed(2).replace('.', ',')}</strong>
        </li>
        <li class="list-group-item d-flex justify-content-between">
          <span>Frete</span>
          <strong>${frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2).replace('.', ',')}`}</strong>
        </li>
        <li class="list-group-item d-flex justify-content-between fs-5 fw-bold">
          <span>Total</span>
          <span>R$ ${total.toFixed(2).replace('.', ',')}</span>
        </li>
      </ul>
    `;
    
    document.getElementById("confirm-payment-btn").addEventListener('click', () => {
        alert('Pagamento (simulado) com sucesso! Obrigado por comprar conosco.');
        db.saveCart([]); 
        window.location.href = 'index.html'; 
    });
  };

  const setupLoginAndRegister = () => {
    const registerForm = document.getElementById("register-form");
    const loginForm = document.getElementById("login-form");

    if (registerForm) {
      registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("registerName").value;
        const email = document.getElementById("registerEmail").value;
        const pass = document.getElementById("registerPassword").value;
        const confirmPass = document.getElementById("registerPasswordConfirm").value;
        if (!name || !email || !pass) {
          alert("Por favor, preencha todos os campos.");
          return;
        }
        if (pass !== confirmPass) {
          alert("As senhas não conferem!");
          return;
        }
        const users = db.getUsers();
        if (users.find(u => u.email === email)) {
          alert("Este email já está cadastrado.");
          return;
        }
        users.push({ name: name, email: email, pass: pass }); 
        db.saveUsers(users);
        alert("Conta criada com sucesso! Você já pode fazer o login.");
        document.getElementById("login-tab").click(); 
      });
    }

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value;
        const pass = document.getElementById("loginPassword").value;
        const users = db.getUsers();
        const user = users.find(u => u.email === email && u.pass === pass);
        if (user) {
          db.loginUser(user); 
          alert("Login efetuado com sucesso!");
          
          const redirectUrl = localStorage.getItem('loginRedirect');
          if (redirectUrl) {
            localStorage.removeItem('loginRedirect'); 
            window.location.href = redirectUrl; 
          } else {
            window.location.href = "index.html"; 
          }
        } else {
          alert("Email ou senha inválidos.");
        }
      });
    }
  };
  
  updateNavbar();       
  updateCartBadge();    
  setupLogout();        
  
  renderProducts("index-product-grid", 3); 
  renderProducts("products-page-grid");    
  renderCartPage();                        
  renderProductDetails();                  
  setupLoginAndRegister();
  
  setupCheckoutButton(); 
  renderPaymentPage();   
});