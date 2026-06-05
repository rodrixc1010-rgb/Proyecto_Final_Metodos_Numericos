// ==========================================
// VARIABLES GLOBALES
// ==========================================
let charts = {}; 

function initChart(id, tipo, etiquetas, datasets) {
    let ctx = document.getElementById(id).getContext('2d');
    if (charts[id]) charts[id].destroy(); 
    charts[id] = new Chart(ctx, { 
        type: tipo, 
        data: { labels: etiquetas, datasets: datasets }, 
        options: { responsive: true, maintainAspectRatio: false } 
    });
}

// ==========================================
// MÓDULO 1: GAUSS-SEIDEL
// ==========================================
function ejecutarGauss() {
    let dN = parseFloat(document.getElementById('dN').value);
    let dC = parseFloat(document.getElementById('dC').value);
    let dS = parseFloat(document.getElementById('dS').value);
    
    let x1 = 0, x2 = 0, x3 = 0;
    let iter = [], labels = [];
    let tbody = document.getElementById('tablaMod1'); 
    tbody.innerHTML = '';
    
    for (let i = 1; i <= 10; i++) {
        x1 = (dN - x2 - x3) / 4; 
        x2 = (dC - x1 - 2*x3) / 5; 
        x3 = (dS - 2*x1 - x2) / 6;
        
        iter.push({x1, x2, x3}); 
        labels.push("Iter " + i);
        tbody.innerHTML += `<tr><td>${i}</td><td>${x1.toFixed(2)}</td><td>${x2.toFixed(2)}</td><td>${x3.toFixed(2)}</td></tr>`;
    }
    
    initChart('graficoMod1', 'line', labels, [
        {label: 'Zona Norte', data: iter.map(d => d.x1), borderColor: 'red'},
        {label: 'Zona Centro', data: iter.map(d => d.x2), borderColor: 'blue'},
        {label: 'Zona Sur', data: iter.map(d => d.x3), borderColor: 'green'}
    ]);
}

// ==========================================
// MÓDULO 2: EULER 
// ==========================================
function ejecutarEuler() {
    let r = parseFloat(document.getElementById('reservaIni').value);
    let dias = parseInt(document.getElementById('diasEdo').value);
    let iter = [], labels = [];
    let tbody = document.getElementById('tablaMod2'); 
    tbody.innerHTML = '';
    
    for (let t = 0; t <= dias; t++) {
        iter.push(r); 
        labels.push("Día " + t);
        tbody.innerHTML += `<tr><td>${t}</td><td class="${r < 0 ? 'text-danger fw-bold' : ''}">${r.toFixed(2)}</td></tr>`;
        
        let pendiente = 50 - (120 + 10*t);
        r = r + 1 * pendiente; 
    }
    
    initChart('graficoMod2', 'line', labels, [
        {label: 'Reserva Diésel (Miles L)', data: iter, borderColor: 'orange', fill: true, backgroundColor: 'rgba(255, 165, 0, 0.2)'}
    ]);
}

// ==========================================
// MÓDULO 3: LAGRANGE 
// ==========================================
function ejecutarLagrange() {
    let x = [1, 5, 10, 15, 20, 30];
    let y = [8, 10, 13, 16, 19, 22];
    let diaEst = parseFloat(document.getElementById('diaInter').value);
    let precioEst = 0, puntosCurva = [], labels = [];

    for (let d = 1; d <= 30; d++) {
        let p = 0;
        for (let i = 0; i < x.length; i++) {
            let L = 1;
            for (let j = 0; j < x.length; j++) {
                if (i !== j) L *= (d - x[j]) / (x[i] - x[j]);
            }
            p += L * y[i];
        }
        puntosCurva.push(p); 
        labels.push("Día " + d);
        if (d === diaEst) precioEst = p;
    }

    document.getElementById('resDia').innerText = diaEst;
    document.getElementById('resPrecio').innerText = precioEst.toFixed(2);
    
    initChart('graficoMod3', 'line', labels, [
        {label: 'Curva de Precio Interpolada (Bs)', data: puntosCurva, borderColor: 'purple'},
        {label: 'Datos Reales', data: x.map(dx => ({x: dx, y: y[x.indexOf(dx)]})), type: 'scatter', backgroundColor: 'black', radius: 5}
    ]);
}

// ==========================================
// MÓDULO 4: INTEGRACIÓN (Trapecio, Simp 1/3 y 3/8)
// ==========================================
function ejecutarIntegracion() {
    let y = [8, 10, 13, 16, 19, 21, 22]; 
    let h = 5; 
    
    let sumaTrapecio = y[0] + 2*(y[1]+y[2]+y[3]+y[4]+y[5]) + y[6];
    let areaTrapecio = (h / 2) * sumaTrapecio;
    
    let sumaSimp13 = y[0] + 4*(y[1]+y[3]+y[5]) + 2*(y[2]+y[4]) + y[6];
    let areaSimp13 = (h / 3) * sumaSimp13;
    
    let sumaSimp38 = y[0] + 3*(y[1]+y[2]+y[4]+y[5]) + 2*y[3] + y[6];
    let areaSimp38 = (3 * h / 8) * sumaSimp38;

    let tbody = document.getElementById('tablaMod4');
    tbody.innerHTML = `
        <tr><td>Regla del Trapecio</td><td class="fw-bold">${areaTrapecio.toFixed(2)}</td></tr>
        <tr><td>Simpson 1/3</td><td class="fw-bold">${areaSimp13.toFixed(2)}</td></tr>
        <tr><td>Simpson 3/8</td><td class="fw-bold">${areaSimp38.toFixed(3)}</td></tr>
    `;

    document.getElementById('gastoCrisis').innerText = areaSimp13.toFixed(2);
    document.getElementById('perdida').innerText = (areaSimp13 - 240).toFixed(2);

    initChart('graficoMod4', 'bar', ["Trapecio", "Simpson 1/3", "Simpson 3/8"], [
        {
            label: 'Costo Calculado (Bs)', 
            data: [areaTrapecio, areaSimp13, areaSimp38], 
            backgroundColor: ['#0d6efd', '#198754', '#dc3545']
        }
    ]);
}

// ==========================================
// MÓDULO 5: NEWTON-RAPHSON 
// ==========================================
function ejecutarNewton() {
    let x = parseFloat(document.getElementById('inicioNewton').value);
    let iter = [], labels = [];
    let tbody = document.getElementById('tablaMod5'); 
    tbody.innerHTML = '';
    
    for (let i = 0; i <= 5; i++) {
        let fx = Math.pow(x, 2) + 20*x - 400; 
        let dfx = 2*x + 20; 
        
        iter.push(fx); 
        labels.push("It " + i);
        tbody.innerHTML += `<tr><td>${i}</td><td>${x.toFixed(5)}</td><td class="${Math.abs(fx) < 0.1 ? 'text-success fw-bold' : ''}">${fx.toFixed(5)}</td></tr>`;
        
        x = x - (fx/dfx); 
    }
    
    initChart('graficoMod5', 'line', labels, [
        {label: 'Saldo Familiar f(x)', data: iter, borderColor: 'teal'}
    ]);
}

// ==========================================
// EJECUTAR TODO AL CARGAR LA PÁGINA
// ==========================================
window.onload = () => { 
    ejecutarGauss(); 
    ejecutarEuler(); 
    ejecutarLagrange(); 
    ejecutarIntegracion(); // <-- Aquí llamamos a la función actualizada
    ejecutarNewton(); 
};