(() => {
    const Validator = {
        textoNoVacio(valor) {
            return typeof valor === 'string' && valor.trim().length > 0;
        },

        correoValido(correo) {
            if (typeof correo !== 'string') return false;
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
        },

        numeroEnRango(valor, min, max) {
            if (valor === '' || valor === null || valor === undefined) return false;
            const num = Number(valor);
            return !Number.isNaN(num) && Number.isFinite(num) && num >= min && num <= max;
        },

        fechaValida(fechaStr) {
            if (!fechaStr || String(fechaStr).trim() === '') return true; // opcional si va vacía
            const fecha = new Date(fechaStr);
            return !Number.isNaN(fecha.getTime());
        },

        validarTarea(datos) {
            const errores = [];
            if (!this.textoNoVacio(datos.titulo)) {
                errores.push('El título de la tarea es obligatorio.');
            }
            if (!this.fechaValida(datos.fechaEntrega)) {
                errores.push('La fecha de entrega no es válida.');
            }
            return errores;
        },

        validarCalificacion(datos) {
            const errores = [];
            if (!this.textoNoVacio(datos.materia)) {
                errores.push('El nombre de la materia es obligatorio.');
            }
            if (!this.numeroEnRango(datos.calificacion, 0, 100)) {
                errores.push('La calificación debe estar entre 0 y 100.');
            }
            if (datos.peso !== undefined && String(datos.peso).trim() !== '') {
                if (!this.numeroEnRango(datos.peso, 0.1, 100)) {
                    errores.push('El peso o ponderación debe ser mayor que 0.');
                }
            }
            return errores;
        },

        validarSimulacion(datos) {
            const errores = [];
            if (!this.numeroEnRango(datos.cantidadTareas, 1, 500)) {
                errores.push('La cantidad de tareas debe ser al menos 1.');
            }
            if (!this.numeroEnRango(datos.horasPorTarea, 0.1, 24)) {
                errores.push('Las horas por tarea deben estar entre 0.1 y 24.');
            }
            if (!this.numeroEnRango(datos.diasDisponibles, 1, 365)) {
                errores.push('Los días disponibles deben ser al menos 1.');
            }
            return errores;
        },

        mostrarErrores(form, errores) {
            let cajaError = form.querySelector('.validator-alert');
            if (!cajaError) {
                cajaError = document.createElement('div');
                cajaError.className = 'validator-alert';
                cajaError.style.cssText = [
                    'background:#fde8e8',
                    'color:#9b1c1c',
                    'border:1px solid #f8b4b4',
                    'padding:10px 12px',
                    'border-radius:8px',
                    'margin-bottom:12px',
                    'font-size:0.9rem'
                ].join(';');
                form.prepend(cajaError);
            }
            cajaError.innerHTML = errores.map((err) => `<div>• ${err}</div>`).join('');
        },

        limpiarErrores(form) {
            const cajaError = form.querySelector('.validator-alert');
            if (cajaError) cajaError.remove();
        },

        obtenerValor(form, selectores) {
            for (const sel of selectores) {
                const el = form.querySelector(sel);
                if (el) return el.value;
            }
            return undefined;
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        const formularios = document.querySelectorAll('form');

        formularios.forEach((form) => {
            form.addEventListener('submit', (e) => {
                let errores = [];

                const titulo = Validator.obtenerValor(form, ['[name="titulo"]', '#titulo', '[name="title"]', '#title']);
                const fechaEntrega = Validator.obtenerValor(form, [
                    '[name="fecha_entrega"]',
                    '[name="fechaEntrega"]',
                    '#fecha_entrega',
                    '#fechaEntrega',
                    '[type="date"]'
                ]);

                const materia = Validator.obtenerValor(form, ['[name="materia"]', '#materia', '[name="subject"]', '#subject']);
                const calificacion = Validator.obtenerValor(form, [
                    '[name="calificacion"]',
                    '[name="nota"]',
                    '#calificacion',
                    '#nota'
                ]);
                const peso = Validator.obtenerValor(form, ['[name="peso"]', '#peso', '[name="ponderacion"]', '#ponderacion']);

                const cantidadTareas = Validator.obtenerValor(form, [
                    '[name="cantidad_tareas"]',
                    '[name="cantidadTareas"]',
                    '#cantidad_tareas',
                    '#cantidadTareas'
                ]);
                const horasPorTarea = Validator.obtenerValor(form, [
                    '[name="horas_por_tarea"]',
                    '[name="horasPorTarea"]',
                    '#horas_por_tarea',
                    '#horasPorTarea'
                ]);
                const diasDisponibles = Validator.obtenerValor(form, [
                    '[name="dias_disponibles"]',
                    '[name="diasDisponibles"]',
                    '#dias_disponibles',
                    '#diasDisponibles'
                ]);

                if (titulo !== undefined || fechaEntrega !== undefined) {
                    errores = errores.concat(Validator.validarTarea({ titulo, fechaEntrega }));
                }

                if (materia !== undefined || calificacion !== undefined) {
                    errores = errores.concat(Validator.validarCalificacion({ materia, calificacion, peso }));
                }

                if (cantidadTareas !== undefined || horasPorTarea !== undefined || diasDisponibles !== undefined) {
                    errores = errores.concat(
                        Validator.validarSimulacion({ cantidadTareas, horasPorTarea, diasDisponibles })
                    );
                }

                if (errores.length > 0) {
                    e.preventDefault();
                    Validator.mostrarErrores(form, errores);
                } else {
                    Validator.limpiarErrores(form);
                }
            });
        });
    });

    window.Validator = Validator;
})();