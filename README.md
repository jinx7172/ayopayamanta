# Agencia de Turismo Ayopayamanta — Plataforma Web de Turismo de Cochabamba

Plataforma web interactiva desarrollada en **HTML5, CSS3 y JavaScript** para la **Agencia de Turismo Ayopayamanta** (fundada por Hernán Coca en Independencia, provincia Ayopaya, y expandida a todo el departamento de Cochabamba, Bolivia).

## Funcionalidades principales

- **Catálogo dinámico de rutas y municipios (13 destinos):** cobertura de Cochabamba (Cercado, Quillacollo, Sacaba), Valle Alto, Trópico, Cono Sur y Ayopaya / Zona Andina (Independencia, Morochata, Cocapata).
- **Filtros jerárquicos en cascada y búsqueda en tiempo real:** navegación por `Región -> Provincia -> Municipio` con migas de pan interactivas (`breadcrumbs`).
- **Ficha Completa interactiva:** fotografías, clima, altitud, distancia GPS, platos típicos, atractivos turísticos, salidas del calendario y tarifas en Bs. de tres paquetes.
- **Calendario mensual interactivo de salidas:** programación de fechas, horarios, guías asignados y cupos libres gestionados por Administrador y Operador.
- **Mapa geoespacial interactivo (Leaflet + OpenStreetMap):** coordenadas reales sin API Key, ventanas emergentes con fotos, conexión **GPS** (`navigator.geolocation`) con cálculo de distancia ortodrómica (**Haversine**) y edición directa de puntos de interés con **20 iconos personalizados y 7 colores**.
- **Autenticación segura y control de acceso por roles (RBAC):** cifrado **SHA-256**, medidor de contraseña segura en vivo, bloqueo temporal tras 3 intentos fallidos y cuatro roles diferenciados (`Admin`, `Operador`, `Guía` y `Turista`).
- **Gestión CRUD y auditoría:** administración de usuarios, rutas, precios, platos típicos, reservas, avisos de ruta en vivo, favoritos y bitácora de auditoría.

## Estructura del proyecto

```text
ayopayamanta/
├── index.html                                     # Aplicación principal
├── css/
│   └── styles.css                                 # Estilos responsivos
├── js/
│   ├── data.js                                    # Catálogo de 13 destinos, gastronomía y POIs
│   ├── auth.js                                    # Autenticación SHA-256 y control de roles (RBAC)
│   ├── calendar.js                                # Calendario mensual de salidas
│   ├── map.js                                     # Mapa Leaflet/OSM, GPS Haversine e iconos personalizados
│   ├── panel.js                                   # Panel de gestión por roles, CRUD y auditoría
│   └── app.js                                     # Lógica general, filtros, fichas y reservas
├── Proyecto_Web_Ayopayamanta_Formato_Oficial.docx # Documentación formal UPDS (Capítulos 1 y 2)
├── Proyecto_Web_Ayopayamanta_Formato_Oficial.pdf
├── Actividad4_Puntos_1_a_4_Ayopayamanta.docx      # Actividad Académica N.º 4 (Puntos 1 al 4)
├── Actividad4_Puntos_1_a_4_Ayopayamanta.pdf
└── ProyectoFinal_Grupo6_Entrega1.pdf
```

## Ejecución local

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/jinx7172/ayopayamanta.git
   ```
2. Abrir `index.html` directamente en el navegador o alojar la carpeta dentro de **Laragon** (`C:\laragon\www\ayopayamanta`) / **Nginx**.

## Equipo de desarrollo (UPDS — Diseño Web II)

- Nilson Javier Salinas Villalpando
- Carlos Eduardo Robles Teran
- Aguilar Kevin Alexander
- **Docente:** Ing. Alejandra Gómez Mendoza
