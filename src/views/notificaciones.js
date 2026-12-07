(function () {
    const ESTILOS_ID = 'estilos-notificaciones-rose';
    if (!document.getElementById(ESTILOS_ID)) {
        const style = document.createElement('style');
        style.id = ESTILOS_ID;
        style.textContent = `
            .rose-toast-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 2000;
                display: flex;
                flex-direction: column;
                gap: 10px;
                max-width: 380px;
                width: calc(100% - 40px);
            }
            .rose-toast {
                background: #fff6f0;
                color: #4C1D3D;
                border-radius: 14px;
                padding: 14px 16px;
                box-shadow: 0 10px 25px rgba(76, 29, 61, 0.22);
                border-left: 5px solid #A33757;
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 12px;
                animation: roseFadeIn 0.22s ease-out;
            }
            .rose-toast.tipo-error {
                border-left-color: #852E4E;
                background: #ffe8e5;
            }
            .rose-toast.tipo-exito {
                border-left-color: #A33757;
                background: #fff6f0;
            }
            .rose-toast-btn {
                background: transparent;
                border: none;
                color: #4C1D3D;
                font-weight: 700;
                cursor: pointer;
                line-height: 1;
                padding: 0 4px;
            }
            .rose-confirm-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(76, 29, 61, 0.45);
                backdrop-filter: blur(2px);
                z-index: 2100;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
            }
            .rose-confirm-card {
                background: #fff6f0;
                color: #4C1D3D;
                border-radius: 18px;
                max-width: 420px;
                width: 100%;
                padding: 22px;
                box-shadow: 0 16px 36px rgba(76, 29, 61, 0.3);
                border: 1px solid rgba(163, 55, 87, 0.25);
            }
            .rose-confirm-actions {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 20px;
            }
            .rose-btn-cancelar {
                background: transparent;
                border: 1px solid #852E4E;
                color: #4C1D3D;
                border-radius: 10px;
                padding: 8px 16px;
                font-weight: 600;
                cursor: pointer;
            }
            .rose-btn-aceptar {
                background: linear-gradient(90deg, #A33757 0%, #DC586D 100%);
                border: none;
                color: #ffffff;
                border-radius: 10px;
                padding: 8px 18px;
                font-weight: 600;
                cursor: pointer;
            }
            @keyframes roseFadeIn {
                from { opacity: 0; transform: translateY(-8px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
        document.head.appendChild(style);
    }

    function obtenerContenedorToasts() {
        let cont = document.getElementById('roseToastContainer');
        if (!cont) {
            cont = document.createElement('div');
            cont.id = 'roseToastContainer';
            cont.className = 'rose-toast-container';
            document.body.appendChild(cont);
        }
        return cont;
    }

    window.mostrarNotificacion = function (mensaje, tipo = 'info', duracion = 3600) {
        const cont = obtenerContenedorToasts();
        const toast = document.createElement('div');
        const claseTipo = tipo === 'error' ? 'tipo-error' : tipo === 'exito' ? 'tipo-exito' : '';
        const icono = tipo === 'error' ? '⚠️' : tipo === 'exito' ? '✅' : '🧁';

        toast.className = `rose-toast ${claseTipo}`;
        toast.innerHTML = `
            <div style="font-size: 0.95rem; font-weight: 500;">
                <span class="me-1">${icono}</span>
                <span>${mensaje}</span>
            </div>
            <button type="button" class="rose-toast-btn" aria-label="Cerrar">✕</button>
        `;

        const cerrar = () => {
            if (toast.parentNode) toast.remove();
        };

        toast.querySelector('.rose-toast-btn').addEventListener('click', cerrar);
        cont.appendChild(toast);

        if (duracion > 0) {
            setTimeout(cerrar, duracion);
        }
    };

    window.confirmarAccion = function (mensaje, titulo = 'Confirmar acción') {
        return new Promise((resolve) => {
            const backdrop = document.createElement('div');
            backdrop.className = 'rose-confirm-backdrop';
            backdrop.innerHTML = `
                <div class="rose-confirm-card">
                    <h5 style="font-weight: 700; margin-bottom: 8px;">${titulo}</h5>
                    <p style="margin-bottom: 0; font-size: 0.95rem;">${mensaje}</p>
                    <div class="rose-confirm-actions">
                        <button type="button" class="rose-btn-cancelar" id="roseBtnCancelar">Cancelar</button>
                        <button type="button" class="rose-btn-aceptar" id="roseBtnAceptar">Confirmar</button>
                    </div>
                </div>
            `;

            const limpiar = (resultado) => {
                backdrop.remove();
                resolve(resultado);
            };

            backdrop.querySelector('#roseBtnCancelar').addEventListener('click', () => limpiar(false));
            backdrop.querySelector('#roseBtnAceptar').addEventListener('click', () => limpiar(true));
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) limpiar(false);
            });

            document.body.appendChild(backdrop);
        });
    };

        window.solicitarMotivo = function (
        mensaje,
        valorInicial = '',
        titulo = 'Ingresar motivo'
    ) {
        return new Promise((resolve) => {
            const backdrop = document.createElement('div');
            backdrop.className = 'rose-confirm-backdrop';
            backdrop.innerHTML = `
                <div class="rose-confirm-card">
                    <h5 style="font-weight: 700; margin-bottom: 8px;">${titulo}</h5>
                    <p style="margin-bottom: 10px; font-size: 0.92rem;">${mensaje}</p>
                    <textarea id="roseInputMotivo" rows="3" style="width: 100%; border-radius: 10px; border: 1px solid rgba(163, 55, 87, 0.35); padding: 8px 10px; color: #4C1D3D; font-size: 0.92rem;">${valorInicial}</textarea>
                    <div class="rose-confirm-actions">
                        <button type="button" class="rose-btn-cancelar" id="roseBtnCancelarMotivo">Cancelar</button>
                        <button type="button" class="rose-btn-aceptar" id="roseBtnAceptarMotivo">Enviar</button>
                    </div>
                </div>
            `;

            const limpiar = (resultado) => {
                backdrop.remove();
                resolve(resultado);
            };

            const textarea = backdrop.querySelector('#roseInputMotivo');
            backdrop.querySelector('#roseBtnCancelarMotivo').addEventListener('click', () => limpiar(null));
            backdrop.querySelector('#roseBtnAceptarMotivo').addEventListener('click', () => limpiar(textarea.value));
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) limpiar(null);
            });

            document.body.appendChild(backdrop);
            textarea.focus();
        });
    };

        window.actualizarAlertaStockHeader = async function () {
        try {
            const linkInsumos = document.getElementById('navLinkInsumosHeader');
            const badge = document.getElementById('badgeAlertaInsumosHeader');
            if (!linkInsumos || !badge) return;

            // Marcar enlace activo también aquí ya que innerHTML no ejecuta <script>
            const rutaActual = window.location.pathname;
            document.querySelectorAll('.header-admin-rose .nav-link').forEach((link) => {
                const href = link.getAttribute('href');
                if (href && rutaActual.endsWith(href)) {
                    link.classList.add('active');
                }
            });

            const token = localStorage.getItem('token');
            const res = await fetch('/api/insumos', {
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                credentials: 'include'
            });
            if (!res.ok) return;

            const insumos = await res.json();
            const criticos = Array.isArray(insumos)
                ? insumos.filter((i) => parseFloat(i.stock_actual) <= parseFloat(i.stock_minimo))
                : [];

            if (criticos.length > 0) {
                linkInsumos.classList.add('nav-link-alerta-stock');
                badge.textContent = `! (${criticos.length})`;
                badge.title = `¡Atención! ${criticos.length} insumo(s) en o por debajo del stock mínimo`;
                badge.classList.remove('d-none');
            } else {
                linkInsumos.classList.remove('nav-link-alerta-stock');
                badge.classList.add('d-none');
            }
        } catch (err) {
            console.error('Error al verificar stock crítico en el header:', err);
        }
    };

    // Observa cuando se inyecta el header compartido en cualquier página admin
    document.addEventListener('DOMContentLoaded', () => {
        const headerContainer = document.getElementById('header-container');
        if (!headerContainer) return;

        if (headerContainer.querySelector('#navLinkInsumosHeader')) {
            window.actualizarAlertaStockHeader();
            return;
        }

        const observer = new MutationObserver(() => {
            if (headerContainer.querySelector('#navLinkInsumosHeader')) {
                observer.disconnect();
                window.actualizarAlertaStockHeader();
            }
        });
        observer.observe(headerContainer, { childList: true, subtree: true });
    });

})();
