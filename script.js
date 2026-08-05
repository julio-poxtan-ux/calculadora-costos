document.addEventListener('DOMContentLoaded', () => {
    
    // Datos iniciales de ejemplo
    const initialProducts = [
        {name: "Producto 1", material: 50, margin: 30},
        {name: "Producto 2", material: 80, margin: 35},
        {name: "Producto 3", material: 120, margin: 40},
        {name: "Producto 4", material: 25, margin: 50},
        {name: "Producto 5", material: 200, margin: 25},
        {name: "Producto 6", material: 45, margin: 30},
        {name: "Producto 7", material: 60, margin: 35},
        {name: "Producto 8", material: 90, margin: 40},
        {name: "Producto 9", material: 150, margin: 30},
        {name: "Producto 10", material: 300, margin: 20},
    ];

    const tbody = document.getElementById('products-tbody');

    // Generar las 10 filas de la tabla
    function renderTable() {
        tbody.innerHTML = '';
        initialProducts.forEach((prod, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${prod.name}</td>
                <td>
                    <input type="number" id="mat-${index}" class="editable input-calc" value="${prod.material}" min="0" step="0.1">
                </td>
                <td id="fijo-${index}">$0.00</td>
                <td id="total-${index}" class="col-total">$0.00</td>
                <td>
                    <input type="number" id="mar-${index}" class="editable input-calc" value="${prod.margin}" min="0" max="99" step="1">
                </td>
                <td id="precio-${index}" class="col-suggested">$0.00</td>
                <td id="ganancia-${index}" class="col-profit">$0.00</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Formatear moneda
    function formatCurrency(value) {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
    }

    // Calcular todo
    function calculateAll() {
        // 1. Gastos Fijos
        const renta = parseFloat(document.getElementById('fx-renta').value) || 0;
        const luz = parseFloat(document.getElementById('fx-luz').value) || 0;
        const agua = parseFloat(document.getElementById('fx-agua').value) || 0;
        const internet = parseFloat(document.getElementById('fx-internet').value) || 0;
        const otros = parseFloat(document.getElementById('fx-otros').value) || 0;
        
        const totalGastosFijos = renta + luz + agua + internet + otros;
        document.getElementById('dash-fixed-costs').innerText = formatCurrency(totalGastosFijos);

        // 2. Volumen de ventas y Costo Fijo Unitario
        const volumen = parseInt(document.getElementById('sales-volume').value) || 1;
        const costoFijoUnitario = totalGastosFijos / volumen;
        document.getElementById('dash-unit-fixed').innerText = formatCurrency(costoFijoUnitario);

        // 3. Variables para el Punto de Equilibrio
        let sumVariableCosts = 0;
        let sumPrices = 0;
        let activeProductsCount = 0;

        // 4. Calcular tabla de productos
        initialProducts.forEach((_, index) => {
            const materialCost = parseFloat(document.getElementById(`mat-${index}`).value) || 0;
            const marginPercent = parseFloat(document.getElementById(`mar-${index}`).value) || 0;
            const marginDecimal = marginPercent / 100;

            // Costo Total = Material + Costo Fijo Unitario
            const costoTotalVivo = materialCost + costoFijoUnitario;
            
            // Precio de Venta = Costo Total / (1 - Margen)
            let precioVenta = 0;
            if (marginDecimal < 1) {
                precioVenta = costoTotalVivo / (1 - marginDecimal);
            }

            // Ganancia = Precio - Costo Total Vivo
            const ganancia = precioVenta - costoTotalVivo;

            // Actualizar DOM
            document.getElementById(`fijo-${index}`).innerText = formatCurrency(costoFijoUnitario);
            document.getElementById(`total-${index}`).innerText = formatCurrency(costoTotalVivo);
            document.getElementById(`precio-${index}`).innerText = formatCurrency(precioVenta);
            document.getElementById(`ganancia-${index}`).innerText = formatCurrency(ganancia);

            // Sumar para promedios (solo si el precio > 0)
            if (precioVenta > 0) {
                sumVariableCosts += materialCost;
                sumPrices += precioVenta;
                activeProductsCount++;
            }
        });

        // 5. Calcular Punto de Equilibrio (Breakeven)
        let breakEvenUnits = 0;
        if (activeProductsCount > 0) {
            const avgVariableCost = sumVariableCosts / activeProductsCount;
            const avgPrice = sumPrices / activeProductsCount;
            const contributionMargin = avgPrice - avgVariableCost;
            
            if (contributionMargin > 0) {
                breakEvenUnits = Math.ceil(totalGastosFijos / contributionMargin);
            }
        }
        
        document.getElementById('dash-breakeven').innerText = isFinite(breakEvenUnits) ? breakEvenUnits.toLocaleString() : "Error";
    }

    // Inicializar tabla y cálculos
    renderTable();
    calculateAll();

    // Agregar event listeners a todos los inputs
    const allInputs = document.querySelectorAll('.input-calc');
    allInputs.forEach(input => {
        input.addEventListener('input', calculateAll);
    });
});
