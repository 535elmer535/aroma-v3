// ============================================================
// AROMA CAFÉ — app.js
// Lógica SPA: navegación, productos y carrito de compras.
// ============================================================

// ==========================
// NAVEGACIÓN SPA
// ==========================
const enlaces = document.querySelectorAll(".nav-link");

enlaces.forEach(function (enlace) {
  enlace.addEventListener("click", function (evento) {
    evento.preventDefault();

    const vista = evento.currentTarget.dataset.view;

    // Oculta todas las vistas
    document.querySelectorAll(".view").forEach(function (seccion) {
      seccion.classList.remove("active");
    });

    // Muestra la vista seleccionada
    document.getElementById("view-" + vista).classList.add("active");
  });
});

// ==========================
// ESTADO DEL CARRITO
// ==========================
let carrito = [];

function guardarCarrito() {
  localStorage.setItem("aroma_carrito", JSON.stringify(carrito));
}

function cargarCarrito() {
  const carritoguardado = localStorage.getItem("aroma_carrito");
  if (carritoguardado) {
    carrito = JSON.parse(carritoguardado);
  }
}

// ==========================
// RENDER PRODUCTOS
// Recibe el array de productos desde el backend.
// Genera las cards con imagen, nombre, descripción,
// precio y botón "Agregar al carrito".
// ==========================
function renderizarProductos(productos) {
  const contenedor = document.getElementById("products-container");
  contenedor.innerHTML = "";

  productos.forEach(function (producto) {
    contenedor.innerHTML += `
      <div class="product-card">

        <!-- Imagen del producto -->
        <div class="product-card__img-wrap">
          <img
            src="${producto.imagen}"
            alt="${producto.nombre}"
            class="product-card__img"
            loading="lazy"
          />
          <!-- Etiqueta de categoría -->
          <span class="product-card__tag">${producto.categoria}</span>
        </div>

        <!-- Información -->
        <div class="product-card__body">
          <h3 class="product-card__name">${producto.nombre}</h3>
          <p class="product-card__desc">${producto.descripcion}</p>

          <div class="product-card__footer">
            <span class="product-price">Bs. ${producto.precio}</span>
            <button class="btn-add" data-id="${producto.id}" aria-label="Agregar ${producto.nombre} al carrito">
              + Agregar
            </button>
          </div>
        </div>

      </div>
    `;
  });

  // Asigna el evento click a cada botón "Agregar"
  document.querySelectorAll(".btn-add").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const id = parseInt(this.dataset.id);
      const producto = productos.find((p) => p.id === id);
      const existente = carrito.find((p) => p.id === producto.id);

      if (existente) {
        // Si ya existe, incrementa la cantidad
        existente.cantidad += 1;
      } else {
        // Si es nuevo, lo agrega con cantidad 1
        carrito.push({ ...producto, cantidad: 1 });
      }
      guardarCarrito();
      actualizarContador();
      renderizarCarrito();

      // Microinteracción: feedback visual en el botón
      this.textContent = "✓ Agregado";
      this.classList.add("btn-add--added");
      const btn = this;
      setTimeout(function () {
        btn.textContent = "+ Agregar";
        btn.classList.remove("btn-add--added");
      }, 1200);
    });
  });
}

// ==========================
// CONTADOR DEL CARRITO (badge)
// Muestra el total de líneas de producto en el badge
// y dispara la animación de pulso.
// ==========================
function actualizarContador() {
  const contador = document.getElementById("cart-count");

  const totalCantidad = carrito.reduce(function (acc, p) {
    return acc + p.cantidad;
  }, 0);

  contador.textContent = totalCantidad;

  // Reinicia la animación de pulso
  contador.classList.remove("bump");
  requestAnimationFrame(() => {
    contador.classList.add("bump");
  });
}

// ==========================
// RENDER CARRITO
// Muestra cada item con:
//   - Imagen miniatura
//   - Nombre y precio unitario
//   - Controles − cantidad +
//   - Subtotal
//   - Botón eliminar (×)
// Al final: total general y botón de checkout.
// ==========================
function renderizarCarrito() {
  const contenedor = document.getElementById("cart-container");
  contenedor.innerHTML = "";

  // Estado vacío
  if (carrito.length === 0) {
    contenedor.innerHTML = `
      <div class="cart-empty">
        <span class="cart-empty__icon">🛒</span>
        <p class="cart-empty__title">Tu carrito está vacío</p>
        <p class="cart-empty__sub">Explora el menú y agrega tus productos favoritos</p>
      </div>
    `;
    return;
  }

  // Renderiza cada item del carrito
  carrito.forEach(function (producto) {
    const subtotal = producto.precio * producto.cantidad;

    contenedor.innerHTML += `
      <div class="cart-item" data-id="${producto.id}">

        <!-- Miniatura del producto -->
        <img
          src="${producto.imagen}"
          alt="${producto.nombre}"
          class="cart-item__img"
        />

        <!-- Nombre y precio unitario -->
        <div class="cart-item__info">
          <strong class="cart-item__name">${producto.nombre}</strong>
          <span class="cart-item__unit">Bs. ${producto.precio} c/u</span>
        </div>

        <!-- Controles de cantidad: − número + -->
        <div class="cart-item__controls">
          <button
            class="qty-btn qty-btn--minus"
            data-id="${producto.id}"
            aria-label="Disminuir cantidad de ${producto.nombre}"
          >−</button>

          <span class="qty-value">${producto.cantidad}</span>

          <button
            class="qty-btn qty-btn--plus"
            data-id="${producto.id}"
            aria-label="Aumentar cantidad de ${producto.nombre}"
          >+</button>
        </div>

        <!-- Subtotal del item -->
        <span class="cart-item__subtotal">Bs. ${subtotal}</span>

        <!-- Botón eliminar -->
        <button
          class="cart-item__remove"
          data-id="${producto.id}"
          aria-label="Eliminar ${producto.nombre} del carrito"
          title="Eliminar"
        >×</button>

      </div>
    `;
  });

  // Total general
  const total = carrito.reduce(function (acc, p) {
    return acc + p.precio * p.cantidad;
  }, 0);

  contenedor.innerHTML += `
    <div class="cart-summary">
      <div class="cart-summary__total">
        <span>Total del pedido</span>
        <strong>Bs. ${total}</strong>
      </div>
      <button class="btn-checkout">
        Finalizar pedido →
      </button>
    </div>
  `;

  // ---- Eventos de los controles de cantidad ----

  // Botón MENOS: disminuye 1; si llega a 0, elimina el item
  document.querySelectorAll(".qty-btn--minus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = parseInt(this.dataset.id);
      const item = carrito.find((p) => p.id === id);

      if (item.cantidad > 1) {
        item.cantidad -= 1;
      } else {
        carrito = carrito.filter((p) => p.id !== id);
      }
      guardarCarrito();
      actualizarContador();
      renderizarCarrito();
    });
  });

  // Botón MÁS: incrementa 1
  document.querySelectorAll(".qty-btn--plus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = parseInt(this.dataset.id);
      const item = carrito.find((p) => p.id === id);
      item.cantidad += 1;
      guardarCarrito();
      actualizarContador();
      renderizarCarrito();
    });
  });

  // Botón ELIMINAR: quita el item completamente
  document.querySelectorAll(".cart-item__remove").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = parseInt(this.dataset.id);
      carrito = carrito.filter((p) => p.id !== id);
      guardarCarrito();
      actualizarContador();
      renderizarCarrito();
    });
  });

  // Botón CHECKOUT: llama a confirmarPedido()
  const btnCheckout = contenedor.querySelector(".btn-checkout");
  if (btnCheckout) {
    btnCheckout.addEventListener("click", function () {
      confirmarPedido();
    });
  }
}

// ==========================
// CARGAR PRODUCTOS DESDE EL BACKEND
// ==========================
async function cargarProductos() {
  const resultado = await apiGet("/api/products");
  if (!resultado.ok) {
    console.error("Error al cargar productos:", resultado.error);
    return;
  }
  renderizarProductos(resultado.datos);
}

// ==========================
// CONFIRMAR PEDIDO
// Envía el carrito al backend y limpia el estado.
// ==========================
async function confirmarPedido() {
  if (carrito.length === 0) return;

  const resultado = await apiPost("/api/orders", {
    items: carrito.map(function (item) {
      return {
        product_id: item.id,
        cantidad: item.cantidad,
      };
    }),
  });

  if (!resultado.ok) {
    alert("Error: " + resultado.error);
    return;
  }

  carrito = [];
  guardarCarrito();
  actualizarContador();
  renderizarCarrito();
  alert(
    "¡Pedido confirmado! Total: Bs. " +
      resultado.datos.total +
      "\nGracias por tu compra en Aroma Café ☕",
  );
}

// ==========================
// FORMULARIO DE CONTACTO
// ==========================
function inicializarFormularioContacto() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const nombre = document.getElementById("contact-name");
    const email = document.getElementById("contact-email");
    const mensaje = document.getElementById("contact-message");

    const errornombre = document.getElementById("error-name");
    const erroremail = document.getElementById("error-email");
    const errormensaje = document.getElementById("error-message");

    const exito = document.getElementById("form-success");

    errornombre.textContent = "";
    erroremail.textContent = "";
    errormensaje.textContent = "";
    exito.textContent = "";

    let valido = true;

    if (nombre.value.trim() === "") {
      errornombre.textContent = "el nombre es obligatorio";
      valido = false;
    }

    if (email.value.trim() === "") {
      erroremail.textContent = "el correo es obligatorio";
      valido = false;
    }

    if (mensaje.value.trim() === "") {
      errormensaje.textContent = "el mensaje es obligatorio";
      valido = false;
    }

    if (!valido) return;

    exito.textContent = "mensaje enviado";
  });
}

// ==========================
// INICIALIZAR
// ==========================
cargarCarrito();
cargarProductos(); // trae los productos del backend (reemplaza renderizarProductos())
renderizarCarrito();
actualizarContador();
inicializarFormularioContacto();
