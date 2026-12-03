// ===== 1. BUSCADOR DE PRODUCTOS =====

const formularioBusqueda = document.querySelector('#form-busqueda');
const inputBusqueda = document.querySelector('#buscar');
const productos = document.querySelectorAll('#catalogo-productos .producto');
const contadorProductos = document.querySelector('#contador-productos');
const catalogoVacio = document.querySelector('#catalogo-vacio');
const catalogo = document.querySelector('#catalogo');
const categorias = document.querySelectorAll('.categorias__item[data-categoria]');


// ACTUALIZAR CATÁLOGO

function actualizarCatalogo() {

    let cantidadVisible = 0;

    productos.forEach(function(producto) {

        if (!producto.classList.contains('oculto')) {
            cantidadVisible++;
        }

    });

    contadorProductos.textContent = cantidadVisible === 1
        ? '1 producto disponible'
        : cantidadVisible + ' productos disponibles';

    catalogoVacio.hidden = cantidadVisible !== 0;

    catalogo.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

}


// BUSCAR PRODUCTOS

formularioBusqueda.addEventListener('submit', function(evento) {

    evento.preventDefault();

    categorias.forEach(function(boton) {
        boton.classList.remove('activo');
    });

    const textoBusqueda = inputBusqueda.value.toLowerCase().trim();

    productos.forEach(function(producto) {

        const nombre = producto.dataset.nombre.toLowerCase();
        const coincide = nombre.includes(textoBusqueda);

        producto.classList.toggle('oculto', !coincide);

    });

    actualizarCatalogo();

});


// ===== 2. FILTRADO POR CATEGORÍAS =====

categorias.forEach(function(boton) {

    boton.addEventListener('click', function() {

        const categoria = boton.dataset.categoria;

        categorias.forEach(function(item) {
            item.classList.remove('activo');
        });

        boton.classList.add('activo');

        inputBusqueda.value = '';

        productos.forEach(function(producto) {

            const coincide = producto.dataset.categoria === categoria
                || categoria === 'todos';

            producto.classList.toggle('oculto', !coincide);

        });

        actualizarCatalogo();

    });

});


// ===== 3. DETALLES DEL PRODUCTO =====

document.addEventListener('click', function(evento) {

    const boton = evento.target.closest('.producto__detalle');

    if (!boton) {
        return;
    }

    const producto = boton.closest('.producto');
    const descripcion = producto.querySelector('.producto__descripcion');

    descripcion.hidden = !descripcion.hidden;

    boton.setAttribute('aria-expanded', !descripcion.hidden);

    boton.textContent = descripcion.hidden
        ? 'Ver detalles'
        : 'Ocultar detalles';

});


// ===== 4. SISTEMA DE FAVORITOS =====

const listaFavoritos = document.querySelector('#lista-favoritos');
const favoritosVacio = document.querySelector('#favoritos-vacio');

const favoritos = recuperarDatos('favoritos');


// AGREGAR Y ELIMINAR FAVORITOS

document.addEventListener('click', function(evento) {

    const boton = evento.target.closest('.producto__favorito');

    if (!boton) {
        return;
    }

    const producto = boton.closest('.producto');
    const id = producto.dataset.id;
    const indice = favoritos.indexOf(id);

    if (indice === -1) {

        favoritos.push(id);

    } else {

        favoritos.splice(indice, 1);

    }

    actualizarCorazones();
    mostrarFavoritos();

});


// ACTUALIZAR CORAZONES

function actualizarCorazones() {

    productos.forEach(function(producto) {

        const boton = producto.querySelector('.producto__favorito');
        const icono = boton.querySelector('i');
        const activo = favoritos.includes(producto.dataset.id);

        boton.classList.toggle('activo', activo);

        icono.classList.toggle('fa-solid', activo);
        icono.classList.toggle('fa-regular', !activo);

        boton.setAttribute('aria-pressed', activo);

    });

}


// MOSTRAR FAVORITOS

function mostrarFavoritos() {

    listaFavoritos.innerHTML = '';

    favoritos.forEach(function(id) {

        const producto = document.querySelector(
            '#catalogo-productos .producto[data-id="' + id + '"]'
        );

        if (!producto) {
            return;
        }

        const copia = producto.cloneNode(true);

        copia.classList.remove('oculto');

        listaFavoritos.appendChild(copia);

    });

    favoritosVacio.hidden = listaFavoritos.children.length !== 0;

    guardarDatos('favoritos', favoritos);

}


// ===== 5. CARRITO DE COMPRAS =====

const listaCarrito = document.querySelector('#lista-carrito');
const contadorCarrito = document.querySelector('#contador-carrito');
const subtotal = document.querySelector('#subtotal');

const carrito = recuperarDatos('carrito');


// AGREGAR PRODUCTOS AL CARRITO

document.addEventListener('click', function(evento) {

    const boton = evento.target.closest('.producto__boton');

    if (!boton) {
        return;
    }

    const producto = boton.closest('.producto');
    const id = producto.dataset.id;

    const existente = carrito.find(function(item) {
        return item.id === id;
    });

    if (existente) {

        existente.cantidad++;

    } else {

        carrito.push({
            id: id,
            nombre: producto.dataset.nombre,
            precio: Number(producto.dataset.precio),
            cantidad: 1
        });

    }

    mostrarCarrito();

});


// MOSTRAR PRODUCTOS DEL CARRITO

function mostrarCarrito() {

    listaCarrito.innerHTML = '';

    carrito.forEach(function(item) {

        const fila = document.createElement('div');

        fila.classList.add('carrito__producto');
        fila.dataset.id = item.id;

        fila.innerHTML = `
            <span class="carrito__producto-nombre">
                ${item.nombre}
            </span>

            <div class="carrito__cantidad">

                <button type="button" class="carrito__disminuir">
                    -
                </button>

                <span>${item.cantidad}</span>

                <button type="button" class="carrito__aumentar">
                    +
                </button>

            </div>

            <div>

                <span>
                    S/ ${(item.precio * item.cantidad).toFixed(2)}
                </span>

                <button type="button" class="carrito__eliminar">
                    Eliminar
                </button>

            </div>
        `;

        listaCarrito.appendChild(fila);

    });

    actualizarCarrito();

    guardarDatos('carrito', carrito);

}


// CONTROLAR CANTIDADES Y ELIMINAR PRODUCTOS

listaCarrito.addEventListener('click', function(evento) {

    const boton = evento.target.closest('button');

    if (!boton) {
        return;
    }

    const fila = boton.closest('.carrito__producto');

    if (!fila) {
        return;
    }

    const indice = carrito.findIndex(function(item) {
        return item.id === fila.dataset.id;
    });

    if (indice === -1) {
        return;
    }

    const item = carrito[indice];

    if (boton.classList.contains('carrito__aumentar')) {

        item.cantidad++;

    } else if (boton.classList.contains('carrito__disminuir')) {

        if (item.cantidad > 1) {
            item.cantidad--;
        }

    } else if (boton.classList.contains('carrito__eliminar')) {

        carrito.splice(indice, 1);

    }

    mostrarCarrito();

});


// ACTUALIZAR CONTADOR Y SUBTOTAL

function actualizarCarrito() {

    let cantidadTotal = 0;
    let precioTotal = 0;

    carrito.forEach(function(item) {

        cantidadTotal += item.cantidad;
        precioTotal += item.precio * item.cantidad;

    });

    contadorCarrito.textContent = cantidadTotal;

    subtotal.textContent = 'S/ ' + precioTotal.toFixed(2);

    actualizarTotal(precioTotal);

}


// ===== 6. CÁLCULO DEL ENVÍO =====

const formularioEnvio = document.querySelector('#form-envio');
const costoEnvio = document.querySelector('#costo-envio');
const totalPedido = document.querySelector('#total-pedido');

let precioEnvio = 0;

const tarifasEnvio = {
    local: 5,
    cercana: 10,
    provincia: 15
};


// CALCULAR COSTO DEL ENVÍO

formularioEnvio.addEventListener('submit', function(evento) {

    evento.preventDefault();

    const zona = formularioEnvio.querySelector('input[name="zona"]:checked');

    if (!zona) {
        return;
    }

    precioEnvio = tarifasEnvio[zona.value] || 0;

    actualizarCarrito();

});


// ACTUALIZAR TOTAL DEL PEDIDO

function actualizarTotal(precioTotal) {

    if (carrito.length === 0) {
        precioEnvio = 0;
    }

    const total = precioTotal + precioEnvio;

    costoEnvio.textContent = 'S/ ' + precioEnvio.toFixed(2);

    totalPedido.textContent = 'S/ ' + total.toFixed(2);

}


// ===== 7. ALMACENAMIENTO LOCAL E INICIALIZACIÓN =====

// RECUPERAR DATOS

function recuperarDatos(clave) {

    try {

        const datos = JSON.parse(localStorage.getItem(clave));

        return Array.isArray(datos) ? datos : [];

    } catch (error) {

        return [];

    }

}


// GUARDAR DATOS

function guardarDatos(clave, datos) {

    try {

        localStorage.setItem(clave, JSON.stringify(datos));

    } catch (error) {

        console.warn('No se pudieron guardar los datos:', clave);

    }

}


// INICIALIZAR LA PÁGINA

actualizarCorazones();
mostrarFavoritos();
mostrarCarrito();













































































