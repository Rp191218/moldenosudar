# Molde sin sudar

Calculadora de Layconsa: con la **Temp OUT** y la **HR** del termohigrómetro HTC-2 da el punto de rocío, el agua fría mínima y a cuánto poner el chiller.

Es un solo archivo, `index.html`. Se abre en cualquier navegador, sin servidor ni internet.

- Punto de rocío: fórmula de Magnus (17.625 / 243.04).
- Agua fría mínima: el rocío redondeado al grado entero de arriba.
- Chiller: 1 °C menos que el agua fría (`RESTA_CHILLER` en `index.html`).
