/**
 * Base de Datos de Turismo de Cochabamba y sus Provincias
 * Incluye Jerarquía de Zonas: Región -> Provincia -> Municipio
 * Coordenadas GPS exactas georreferenciadas, fotos para cada atractivo y plato típico.
 */

const cochabambaTurismoData = [
  // ==========================================
  // REGIÓN METROPOLITANA
  // ==========================================
  {
    id: "cercado-cochabamba",
    region: "Metropolitana",
    provincia: "Cercado",
    municipio: "Cochabamba (Ciudad)",
    distanciaBaseKm: 0,
    coords: [-17.3938, -66.1575], // Plaza 14 de Septiembre
    banner: "https://images.unsplash.com/photo-1589556264800-08ae9e129a8c?auto=format&fit=crop&w=800&q=80",
    descripcion: "Corazón del valle y Capital Gastronómica de Bolivia. Famosa por su clima primaveral perenne, jardines floridos y el colosal Cristo de la Concordia que custodia la urbe.",
    altura: "2,558 m.s.n.m.",
    clima: "Templado primaveral (14°C - 27°C)",
    platosTipicos: [
      {
        nombre: "Silpancho Cochabambino",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Fino filete de carne apanada servido sobre arroz y papas doradas, coronado con dos huevos fritos y ensalada de tomate, cebolla y locoto picado.",
        ingredientes: ["Carne de res apanada", "Arroz blanco", "Papas doradas", "Huevos fritos", "Llajwa fresca"],
        lugarRecomendado: "Plaza de las Banderas y Calle de los Silpanchos (Calle Ecuador)"
      },
      {
        nombre: "Pique Macho",
        imagen: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Generosa bandeja de trozos de lomo de res jugoso salteado con salchichas, huevo duro, papas fritas, pimientos y locotos picantes.",
        ingredientes: ["Lomo de res", "Salchicha vienesa", "Papas fritas", "Locoto verde", "Huevo duro"],
        lugarRecomendado: "El Prado y Restaurantes de la Av. América"
      },
      {
        nombre: "Chicharrón Tradicional",
        imagen: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=600&q=80",
        descripcion: "Trozos crujientes de carne de cerdo cocidos a fuego vivo en pailas de cobre con chicha y manteca, servidos con mote tierno y llajwa al batán.",
        ingredientes: ["Costillas de cerdo", "Mote de maíz", "Papa huaycha", "Llajwa al batán"],
        lugarRecomendado: "Zona de la Chimba y Av. Petrolera"
      }
    ],
    puntosInteres: [
      {
        nombre: "Cristo de la Concordia (Cerro San Pedro)",
        tipo: "Monumento",
        coords: [-17.3842, -66.1352],
        imagen: "https://images.unsplash.com/photo-1589556264800-08ae9e129a8c?auto=format&fit=crop&w=600&q=80",
        descripcion: "Una de las estatuas de Jesús más altas del mundo (40.44 m con pedestal). Ofrece vista panorámica de 360° de todo el valle."
      },
      {
        nombre: "Palacio Portales (Fundación Simón I. Patiño)",
        tipo: "Cultura",
        coords: [-17.3739, -66.1554],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Joya renacentista francesa construida por el magnate del estaño Simón I. Patiño, rodeada de jardines versallescos."
      },
      {
        nombre: "La Cancha (Mercado Abierto)",
        tipo: "Comercio / Gastronomía",
        coords: [-17.4045, -66.1578],
        imagen: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=600&q=80",
        descripcion: "El mercado popular al aire libre más extenso de Sudamérica, centro neurálgico de artesanías y gastronomía típica."
      }
    ],
    fiestasTradicionales: ["Carnaval de la Concordia (Corso de Corsos)", "Aniversario Departamental (14 de Septiembre)"],
    transporte: "Punto central de partida con Terminal de Buses central y Aeropuerto Internacional Jorge Wilstermann."
  },
  {
    id: "quillacollo-quillacollo",
    region: "Metropolitana",
    provincia: "Quillacollo",
    municipio: "Quillacollo",
    distanciaBaseKm: 13,
    coords: [-17.3986, -66.2785], // Templo San Ildefonso / Plaza
    banner: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
    descripcion: "Tierra de profunda devoción mariana y folklore. Conocida como la 'Tierra de la Integración Nacional' por congregar a miles de devotos que veneran a la Virgen de Urkupiña.",
    altura: "2,425 m.s.n.m.",
    clima: "Templado seco (12°C - 26°C)",
    platosTipicos: [
      {
        nombre: "Lechón al Horno Quillacolleño",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cerdo lechón asado al horno de leña hasta lograr cuero crocante, acompañado de papa rellena, plátano asado y ensalada criolla.",
        ingredientes: ["Lechón marinado", "Papas doradas", "Plátano maduro", "Ensalada y llajwa"],
        lugarRecomendado: "Plaza Bolívar y Mercado Martín Cárdenas"
      },
      {
        nombre: "K'awi (Costillar hervido)",
        imagen: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
        descripcion: "Tierno costillar de res hervido con hierbas aromáticas andinas, servido con choclo dulce y papa cocida.",
        ingredientes: ["Pecho de res", "Choclo tierno", "Papa harinosa", "Llajwa"],
        lugarRecomendado: "Ferias gastronómicas de Quillacollo"
      }
    ],
    puntosInteres: [
      {
        nombre: "Santuario de la Virgen de Urkupiña",
        tipo: "Religioso",
        coords: [-17.3986, -66.2785],
        imagen: "https://images.unsplash.com/photo-1548625361-195977936a6b?auto=format&fit=crop&w=600&q=80",
        descripcion: "Templo parroquial de San Ildefonso donde se congregan peregrinos de todo el continente."
      },
      {
        nombre: "Cerro Cota (Calvario de Urkupiña)",
        tipo: "Tradición",
        coords: [-17.4120, -66.2890],
        imagen: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
        descripcion: "Lugar donde los fieles extraen piedras simbólicas como promesa de fe, prosperidad y trabajo."
      },
      {
        nombre: "Qollcas de Cotapachi",
        tipo: "Arqueología",
        coords: [-17.4250, -66.2610],
        imagen: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Silos incaicos construidos por el Inca Huayna Cápac para almacenar granos de maíz de todo el imperio."
      }
    ],
    fiestasTradicionales: ["Festividad de la Virgen de Urkupiña (14 al 16 de Agosto)", "Feria del Lechón"],
    transporte: "Trufis líneas 211, 212 desde Av. Heroínas y Ayacucho (25 min aprox)."
  },
  {
    id: "sacaba-sacaba",
    region: "Metropolitana",
    provincia: "Chapare (Valle)",
    municipio: "Sacaba",
    distanciaBaseKm: 14,
    coords: [-17.4042, -66.0408], // Plaza Principal de Sacaba
    banner: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    descripcion: "Primera sección de la provincia Chapare en su zona de valle. Célebre como la 'Tierra del Chicharrón' y puerta de entrada al Parque Nacional Carrasco.",
    altura: "2,719 m.s.n.m.",
    clima: "Fresco y agradable (11°C - 24°C)",
    platosTipicos: [
      {
        nombre: "Chicharrón de Sacaba",
        imagen: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=600&q=80",
        descripcion: "Crocante carne de cerdo cocinada a fuego vivo a leña en enormes peroles de cobre, servida con mote blanco y k'allu.",
        ingredientes: ["Carne de cerdo", "Chicha de maíz", "Mote blanco", "K'allu con quesillo"],
        lugarRecomendado: "Avenida Villazón y Ruta del Chicharrón"
      },
      {
        nombre: "Enrollado de Cerdo",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Corte magro de cerdo aderezado con especias andinas, prensado y cortado en rodajas, acompañado con escabeche.",
        ingredientes: ["Carne de cerdo sazonada", "Escabeche de verduras", "Papa cocida"],
        lugarRecomendado: "Mercado Central de Sacaba"
      }
    ],
    puntosInteres: [
      {
        nombre: "Parque Cretácico de Sacaba",
        tipo: "Familiar",
        coords: [-17.4080, -66.0350],
        imagen: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
        descripcion: "Parque temático con réplicas gigantes de dinosaurios andinos y áreas de paseo familiar."
      },
      {
        nombre: "Laguna San Isidro",
        tipo: "Ecoturismo",
        coords: [-17.3500, -66.0200],
        imagen: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
        descripcion: "Espejo de agua rodeado de bosques de pinos y queñuas ideal para senderismo y paseos campestres."
      }
    ],
    fiestasTradicionales: ["Feria del Chicharrón (Junio)", "Fiesta de San Pedro (29 de Junio)"],
    transporte: "Trufis líneas 212, 230, 240 desde Av. Oquendo y República (20 a 30 min)."
  },

  // ==========================================
  // REGIÓN AYOPAYA / ANDINA
  // ==========================================
  {
    id: "ayopaya-independencia",
    region: "Ayopaya y Zona Andina",
    provincia: "Ayopaya",
    municipio: "Independencia (Villa de Independencia)",
    distanciaBaseKm: 215,
    // Coordenadas EXACTAS de la Plaza de Villa de la Independencia (Ayopaya)
    coords: [-17.0841, -66.8194],
    banner: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    descripcion: "Cuna de la histórica Republiqueta de Ayopaya durante la independencia. Municipio de majestuosos cañones, valles fértiles, producción de chirimoyas gigantes, miel pura y textiles originarios milenarios.",
    altura: "2,630 m.s.n.m.",
    clima: "Valles templados y cabeceras frías (9°C - 22°C)",
    platosTipicos: [
      {
        nombre: "Sopa de Trigo y Pecho de Res",
        imagen: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
        descripcion: "Reconfortante caldo tradicional de montaña preparado con trigo pelado al batán, papas nativas andinas y tierno pecho de res.",
        ingredientes: ["Trigo pelado andino", "Pecho de res", "Papas nativas", "Verduras del huerto"],
        lugarRecomendado: "Mercado Municipal de Independencia"
      },
      {
        nombre: "Papa Huaycha con Quesillo Criollo y Llajwa",
        imagen: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
        descripcion: "Papas nativas huaychas hervidas en su piel acompañadas del renombrado quesillo criollo fresco de Ayopaya y picante llajwa con ulupica.",
        ingredientes: ["Papa Huaycha", "Quesillo artesanal de Ayopaya", "Ulupica y locoto"],
        lugarRecomendado: "Ferias comunales de los domingos"
      },
      {
        nombre: "Chirimoya Gigante y Miel Virgen",
        imagen: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80",
        descripcion: "Degustación de chirimoyas gigantes catalogadas entre las más aromáticas y dulces de Bolivia, y néctar de miel silvestre virgen.",
        ingredientes: ["Chirimoya madura", "Miel de abeja nativa"],
        lugarRecomendado: "Comunidad de Sivingani y Huertos de Independencia"
      }
    ],
    puntosInteres: [
      {
        nombre: "Cañón y Río Santa Rosa (Walliquiani)",
        tipo: "Aventura y Naturaleza",
        // Coordenadas exactas en el valle/cañón al norte de la villa
        coords: [-17.0420, -66.8210],
        imagen: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
        descripcion: "Impresionantes cañones rocosos labrados por el agua, pozas naturales cristalinas, apiarios ecológicos y senderos paisajísticos."
      },
      {
        nombre: "Mirador de la Republiqueta y Centro Histórico",
        tipo: "Histórico",
        coords: [-17.0825, -66.8180],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Mirador con vista a todo el valle en honor a los líderes guerrilleros José Miguel Lanza y Eusebio Lira que resistieron 15 años."
      },
      {
        nombre: "Talleres de Tejidos Originarios de Ayopaya",
        tipo: "Artesanía Viva",
        coords: [-17.0850, -66.8220],
        imagen: "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=600&q=80",
        descripcion: "Centros artesanales donde maestras quechuas tejen mantas y fajas en telares de cuatro estacas con iconografía prehispánica."
      }
    ],
    fiestasTradicionales: ["Feria de la Chirimoya y la Miel (Mayo)", "Fiesta Patronal de San Miguel Arcángel (29 de Septiembre)"],
    transporte: "Buses y surubíes desde la Terminal de Buses Provincial de Cochabamba (Av. 6 de Agosto / Panamericana). Tiempo aprox: 5 a 6 horas."
  },
  {
    id: "ayopaya-morochata",
    region: "Ayopaya y Zona Andina",
    provincia: "Ayopaya",
    municipio: "Morochata",
    distanciaBaseKm: 75,
    coords: [-17.2345, -66.5321], // Plaza de Morochata
    banner: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    descripcion: "Capital de la Papa de Cochabamba. Tierras andinas que albergan más de 40 variedades nativas de papa, aguas termales medicinales y lagunas glaciares.",
    altura: "2,980 m.s.n.m.",
    clima: "Templado a frío de montaña (6°C - 19°C)",
    platosTipicos: [
      {
        nombre: "Papas Nativas Asadas con Quesillo",
        imagen: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
        descripcion: "Degustación de papas pinta boca, huaycha y runa asadas, servidas calientes con quesillo tierno derretido y llajwa.",
        ingredientes: ["Papas nativas", "Quesillo criollo", "Uchucuta"],
        lugarRecomendado: "Plaza Principal de Morochata"
      },
      {
        nombre: "Chairo Andino",
        imagen: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
        descripcion: "Sopa ancestral espesa de chuño machacado al batán con carne de cordero, zanahoria y hierbabuena fresca.",
        ingredientes: ["Chuño picado", "Carne de cordero", "Habas tiernas", "Hierbabuena"],
        lugarRecomendado: "Comedores comunitarios"
      }
    ],
    puntosInteres: [
      {
        nombre: "Aguas Termales de Morochata",
        tipo: "Salud y Termalismo",
        coords: [-17.2450, -66.5250],
        imagen: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
        descripcion: "Vertientes termominerales naturales ricas en azufre y minerales excelentes para relajación muscular."
      },
      {
        nombre: "Lagunas Glaciares del Tunari",
        tipo: "Naturaleza",
        coords: [-17.2200, -66.5100],
        imagen: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
        descripcion: "Rutas de senderismo hacia lagunas de altura habitadas por truchas silvestres y aves andinas."
      }
    ],
    fiestasTradicionales: ["Feria Nacional de la Papa Nativa (Junio)", "Fiesta de la Virgen del Carmen (16 de Julio)"],
    transporte: "Minibuses y trufis desde Quillacollo (Av. Blanco Galindo km 11 hacia el norte). Tiempo: 2.5 horas."
  },

  // ==========================================
  // VALLE ALTO
  // ==========================================
  {
    id: "esteban-arce-tarata",
    region: "Valle Alto",
    provincia: "Esteban Arce",
    municipio: "Tarata",
    distanciaBaseKm: 35,
    coords: [-17.6111, -66.0222], // Plaza y centro histórico
    banner: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    descripcion: "La 'Villa Colonial' de Cochabamba. Poblado de callejuelas empedradas, tejas musgosas, puentes coloniales y cuna de dos presidentes de Bolivia.",
    altura: "2,766 m.s.n.m.",
    clima: "Templado y seco soleado (12°C - 25°C)",
    platosTipicos: [
      {
        nombre: "Chorizo Tarateño",
        imagen: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Embutido artesanal sazonado con ají amarillo, hierbabuena y comino, frito y acompañado de mote, papas doradas y ensalada criolla.",
        ingredientes: ["Carne de cerdo", "Ají amarillo", "Mote de maíz", "Quesillo criollo"],
        lugarRecomendado: "Puestos tradicionales de la Plaza Principal y Mercado"
      },
      {
        nombre: "Rosquetes Tarateños",
        imagen: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
        descripcion: "Exquisitas rosquillas de masa horneada esponjosa con glaseado nevado de clara batida y azúcar.",
        ingredientes: ["Harina de trigo", "Huevos de granja", "Glaseado nevado"],
        lugarRecomendado: "Panaderías tradicionales del centro"
      }
    ],
    puntosInteres: [
      {
        nombre: "Convento de San José de Tarata",
        tipo: "Histórico",
        coords: [-17.6105, -66.0235],
        imagen: "https://images.unsplash.com/photo-1548625361-195977936a6b?auto=format&fit=crop&w=600&q=80",
        descripcion: "Fundado en 1792, custodia pinturas coloniales, catacumbas y el cuerpo incorrupto de San Severino."
      },
      {
        nombre: "Templo de San Pedro",
        tipo: "Arquitectura",
        coords: [-17.6115, -66.0215],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Templo del siglo XVIII con órgano de tubos de madera tallado en cedro y retablos en pan de oro."
      }
    ],
    fiestasTradicionales: ["Festividad de San Severino 'El Santo de la Lluvia' (Noviembre)", "Feria del Chorizo y la Chicha (Octubre)"],
    transporte: "Trufis cada 15 min desde Av. 6 de Agosto y Barrientos (45 min de carretera asfaltada)."
  },
  {
    id: "german-jordan-cliza",
    region: "Valle Alto",
    provincia: "Germán Jordán",
    municipio: "Cliza",
    distanciaBaseKm: 37,
    coords: [-17.5918, -65.9342], // Plaza Principal de Cliza
    banner: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    descripcion: "Famosa en toda Bolivia por su fiesta dominical de sabores y su célebre Pichón. Valle de huertas fértiles y chicha kulli de maíz morado.",
    altura: "2,740 m.s.n.m.",
    clima: "Templado agradable (13°C - 26°C)",
    platosTipicos: [
      {
        nombre: "Pichón a la Brasa / a la Paila",
        imagen: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=600&q=80",
        descripcion: "Plato estrella: paloma tierna de granja adobada con hierbas y asada a las brasas, servida con fideo rebozado al maní y arroz.",
        ingredientes: ["Pichón tierno", "Fideo al maní", "Papa imilla", "Ensalada y llajwa"],
        lugarRecomendado: "Mercado Central de Cliza y Cabañas Gastronómicas"
      },
      {
        nombre: "Chicha Kulli (Chicha morada)",
        imagen: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80",
        descripcion: "Bebida fermentada ancestral preparada exclusivamente con maíz morado kulli, dulce y de textura suave.",
        ingredientes: ["Maíz morado nativo", "Muku fermentado", "Agua pura de pozo"],
        lugarRecomendado: "Chicherías tradicionales en Cliza y Tolata"
      }
    ],
    puntosInteres: [
      {
        nombre: "Mercado Gastronómico Dominical",
        tipo: "Gastronómico",
        coords: [-17.5910, -65.9330],
        imagen: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
        descripcion: "Epicentro culinario del Valle Alto donde se degusta el pichón recién salido de las brasas."
      },
      {
        nombre: "Templo del Carmen",
        tipo: "Cultural",
        coords: [-17.5925, -65.9350],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Templo histórico frente a la plaza principal, testigo de la historia republicana del valle."
      }
    ],
    fiestasTradicionales: ["Feria del Pichón (Julio)", "Fiesta de la Virgen del Carmen (16 de Julio)"],
    transporte: "Trufis desde la Parada a Cliza en Av. Barrientos y Guayaramerín (50 min)."
  },
  {
    id: "punata-punata",
    region: "Valle Alto",
    provincia: "Punata",
    municipio: "Punata",
    distanciaBaseKm: 47,
    coords: [-17.5927, -65.8497], // Plaza Principal de Punata
    banner: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80",
    descripcion: "La 'Perla del Valle'. Gran centro agropecuario y comercial famoso por su feria semanal de ganado, su chicha punateña y sus rosquetes gigantes.",
    altura: "2,732 m.s.n.m.",
    clima: "Templado soleado (12°C - 26°C)",
    platosTipicos: [
      {
        nombre: "Cuy Frito Punateño",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cuy crocante marinado con ajo y ají amarillo frito al perol, acompañado de chuño phuti con huevo y quesillo.",
        ingredientes: ["Cuy de granja", "Chuño phuti", "Papa andina", "Llajwa"],
        lugarRecomendado: "Restaurantes campestres de la campiña de Punata"
      },
      {
        nombre: "Rosquetes Gigantes de Punata",
        imagen: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
        descripcion: "Rosquetes de gran tamaño horneados con merengue de clara batida a la nieve aromatizado con toques de limón.",
        ingredientes: ["Harina selecta", "Claras de huevo batidas", "Azúcar y limón"],
        lugarRecomendado: "Calle de las Rosqueteras (Mercado Antiguo)"
      }
    ],
    puntosInteres: [
      {
        nombre: "Feria Tradicional de los Martes",
        tipo: "Cultura Viva",
        coords: [-17.5940, -65.8480],
        imagen: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=600&q=80",
        descripcion: "Una de las ferias de compra-venta y trueque campesino más dinámicas y tradicionales de Bolivia."
      },
      {
        nombre: "Santuario del Señor de los Milagros",
        tipo: "Religioso",
        coords: [-17.5920, -65.8505],
        imagen: "https://images.unsplash.com/photo-1548625361-195977936a6b?auto=format&fit=crop&w=600&q=80",
        descripcion: "Monumento nacional donde se venera al Cristo milagroso, patrono de los valles cochabambinos."
      }
    ],
    fiestasTradicionales: ["Festividad del Señor de los Milagros (Septiembre)", "Feria del Rosquete"],
    transporte: "Trufis y 'Surubíes' desde Av. República y 6 de Agosto (1 hora)."
  },
  {
    id: "arani-arani",
    region: "Valle Alto",
    provincia: "Arani",
    municipio: "Arani",
    distanciaBaseKm: 55,
    coords: [-17.5996, -65.6654], // Plaza Principal de Arani
    banner: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    descripcion: "La 'Tierra del Pan y del Viento'. Famosa en el mundo por sus enormes panes de trigo horneados en hornos de barro centenarios con abundante queso criollo.",
    altura: "2,761 m.s.n.m.",
    clima: "Fresco y templado (10°C - 24°C)",
    platosTipicos: [
      {
        nombre: "Pan de Arani (Mama Qhonqhi y Chamillo)",
        imagen: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
        descripcion: "Hogaza artesanal dorada con abundante quesillo criollo en el corazón, horneada con leña de eucalipto.",
        ingredientes: ["Harina de trigo integral", "Quesillo criollo de vaca", "Manteca vegetal", "Agua de manantial"],
        lugarRecomendado: "Hornos de pan en la entrada y plaza de Arani"
      },
      {
        nombre: "Habas Phusphu y K'allu",
        imagen: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
        descripcion: "Habas tiernas cocidas en su vaina acompañadas de quesillo fresco desmenuzado, cebolla tierna y tomate.",
        ingredientes: ["Habas del valle", "Quesillo fresco", "Cebolla verde", "Locoto"],
        lugarRecomendado: "Mercado de Arani"
      }
    ],
    puntosInteres: [
      {
        nombre: "Santuario de la Virgen La Bella",
        tipo: "Patrimonio Religioso",
        coords: [-17.5990, -65.6660],
        imagen: "https://images.unsplash.com/photo-1548625361-195977936a6b?auto=format&fit=crop&w=600&q=80",
        descripcion: "Templo del siglo XVII declarado Monumento Nacional que alberga el altar barroco de la Virgen La Bella."
      },
      {
        nombre: "Ruta de los Molinos de Agua Coloniales",
        tipo: "Histórico",
        coords: [-17.5950, -65.6620],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Antiguos molinos hidráulicos de piedra donde se molía el trigo que abastecía a las minas de Potosí."
      }
    ],
    fiestasTradicionales: ["Festividad de la Virgen La Bella (23 al 25 de Agosto)", "Feria del Pan de Arani (Octubre)"],
    transporte: "Trufis desde la Parada de Punata/Arani en Av. República y Barrientos (1h 15min)."
  },

  // ==========================================
  // CONO SUR
  // ==========================================
  {
    id: "carrasco-pocona-incallajta",
    region: "Cono Sur",
    provincia: "Carrasco",
    municipio: "Pocona (Incallajta)",
    distanciaBaseKm: 140,
    coords: [-17.7093, -65.3945], // Pocona centro
    banner: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=800&q=80",
    descripcion: "Hogar de Incallajta, la majestuosa ciudadela y fortaleza incaica más imponente de Bolivia y la mayor del Collasuyo, construida entre valles y selvas.",
    altura: "2,900 m.s.n.m.",
    clima: "Templado a frío nocturno (8°C - 22°C)",
    platosTipicos: [
      {
        nombre: "Uchuku Poconeño",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Plato ceremonial que combina carnes de res, cordero y pollo en ají rojo, servidas con phutu de chuño y achakana.",
        ingredientes: ["Carnes mixtas", "Ají rojo poconeño", "Achakana", "Chuño phutu"],
        lugarRecomendado: "Pueblo histórico de Pocona"
      },
      {
        nombre: "Trucha de Vertiente",
        imagen: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80",
        descripcion: "Fresca trucha a la plancha criada en los arroyos puros de la cordillera de Pocona.",
        ingredientes: ["Trucha fresca", "Papas doradas", "Ensalada verde"],
        lugarRecomendado: "Cabañas turísticas cercanas a Incallajta"
      }
    ],
    puntosInteres: [
      {
        nombre: "Ciudadela Arqueológica de Incallajta",
        tipo: "Patrimonio Arqueológico",
        coords: [-17.5015, -65.3930],
        imagen: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Construida por el Inca Tupac Yupanqui. Destaca la 'Kallanka' (78x25m), un inmenso recinto techado prehispánico y su cascada sagrada."
      },
      {
        nombre: "Pueblo Colonial de Pocona",
        tipo: "Pueblo Histórico",
        coords: [-17.7093, -65.3945],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Tranquilo poblado interandino con calles empedradas, arquitectura rústica de adobe y huertos frutales."
      }
    ],
    fiestasTradicionales: ["Inti Raymi en Incallajta (21 de Junio)", "Fiesta de la Virgen del Rosario"],
    transporte: "Ruta antigua a Santa Cruz, desvío en el km 118 hacia Pocona / Incallajta (aprox. 3 horas)."
  },
  {
    id: "carrasco-totora",
    region: "Cono Sur",
    provincia: "Carrasco",
    municipio: "Totora",
    distanciaBaseKm: 142,
    coords: [-17.5914, -65.1663], // Plaza Principal de Totora
    banner: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
    descripcion: "Joya colonial de Bolivia y escenario de películas. Pueblo de tejados rojos, callejuelas de ensueño, arcos de piedra y pianos antiguos en casonas señoriales.",
    altura: "2,795 m.s.n.m.",
    clima: "Templado andino (10°C - 23°C)",
    platosTipicos: [
      {
        nombre: "K'jaras Totoreñas",
        imagen: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cuero y costillas de cerdo tierno cocidos a la brasa y al vapor sobre piedras calientes, con papas hervidas, mote y llajwa.",
        ingredientes: ["Cuero de cerdo", "Costillas jugosas", "Mote de maíz", "Llajwa espesa"],
        lugarRecomendado: "Picanterías de Totora"
      },
      {
        nombre: "Empanadas de Lacayote",
        imagen: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
        descripcion: "Empanadas caseras horneadas rellenas de dulce de lacayote confitado con toques de canela.",
        ingredientes: ["Masa horneada", "Lacayote confitado", "Canela"],
        lugarRecomendado: "Horno de la Casa de la Cultura"
      }
    ],
    puntosInteres: [
      {
        nombre: "Centro Histórico de Totora",
        tipo: "Arquitectura Colonial",
        coords: [-17.5914, -65.1663],
        imagen: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80",
        descripcion: "Conjunto de casonas con balcones de madera tallada y patios empedrados preservados intactos."
      },
      {
        nombre: "Puente Colonial de Piedra",
        tipo: "Histórico",
        coords: [-17.5925, -65.1680],
        imagen: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Puente peatonal de arco romano construido durante la época virreinal sobre el río del pueblo."
      }
    ],
    fiestasTradicionales: ["Festival Nacional del Piano (Octubre)", "Fiesta del Niño San Salvador (1 de Enero)"],
    transporte: "Buses diarios desde la Terminal de Buses de Cochabamba (3.5 horas de viaje pavimentado)."
  },
  {
    id: "campero-aiquile",
    region: "Cono Sur",
    provincia: "Campero",
    municipio: "Aiquile",
    distanciaBaseKm: 217,
    coords: [-18.2002, -65.1806], // Plaza de Aiquile
    banner: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    descripcion: "Capital Nacional e Internacional del Charango. Cuna de los más ilustres maestros luthiers del mundo andino y epicentro de música, tradiciones quechuas y valles secos.",
    altura: "2,250 m.s.n.m.",
    clima: "Cálido y seco (15°C - 30°C)",
    platosTipicos: [
      {
        nombre: "Uchuku Aiquileño",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Exquisito plato tradicional con carnes de res, pato y pollo servidas con ají de maní, pastelito de arroz y chuchusqa.",
        ingredientes: ["Carne de res y pato", "Ají con maní", "Pastel de arroz al horno"],
        lugarRecomendado: "Mercado Central y Ferias de Aiquile"
      },
      {
        nombre: "Chivo a la Cruz",
        imagen: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cabrito asado pacientemente a la leña durante 4 horas al estilo campestre de los valles del sur.",
        ingredientes: ["Carne de cabrito", "Mote", "Papas andinas"],
        lugarRecomendado: "Restaurantes campestres del camino"
      }
    ],
    puntosInteres: [
      {
        nombre: "Museo del Charango de Aiquile",
        tipo: "Música y Arte",
        coords: [-18.1995, -65.1810],
        imagen: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
        descripcion: "Exhibe la mayor colección del mundo de charangos tallados en maderas nobles (walaycho, ronroco, chillador)."
      },
      {
        nombre: "Talleres de Luthiers",
        tipo: "Tradición Viva",
        coords: [-18.2010, -65.1795],
        imagen: "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=600&q=80",
        descripcion: "Visita a talleres familiares donde los artesanos construyen y afinan charangos a mano."
      }
    ],
    fiestasTradicionales: ["Festival Internacional del Charango (Noviembre)", "Fiesta de la Virgen de la Candelaria"],
    transporte: "Flotas y expresos desde la Terminal de Buses de Cochabamba (4 a 5 horas por carretera asfaltada)."
  },

  // ==========================================
  // EL TRÓPICO DE COCHABAMBA (CHAPARE)
  // ==========================================
  {
    id: "chapare-villa-tunari",
    region: "El Trópico",
    provincia: "Chapare (Selva)",
    municipio: "Villa Tunari",
    distanciaBaseKm: 160,
    coords: [-16.9728, -65.4202], // Centro de Villa Tunari y puente
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
    descripcion: "Capital del Ecoturismo y Aventura de Cochabamba. Exuberante selva tropical amazónica, caudalosos ríos cristalinos, parques de fauna silvestre y deportes extremos.",
    altura: "300 m.s.n.m.",
    clima: "Cálido húmedo tropical (22°C - 34°C)",
    platosTipicos: [
      {
        nombre: "Tambaquí / Pacú a la Parrilla",
        imagen: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80",
        descripcion: "Pescado amazónico de río asado a las brasas con limón criollo fresco, acompañado de yuca hervida y arroz con queso.",
        ingredientes: ["Pescado Tambaquí entero", "Yuca cocida", "Arroz con queso", "Plátano frito"],
        lugarRecomendado: "Cabañas a orillas del Río Espíritu Santo"
      },
      {
        nombre: "Surubí al Horno / Chicharrón de Surubí",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cortes de pescado sin espinas rebozados y dorados con yuca frita crocante y salsa tártara.",
        ingredientes: ["Filete fresco de Surubí", "Yuca crujiente", "Salsa tártara y limón"],
        lugarRecomendado: "Restaurantes de la Avenida Principal"
      },
      {
        nombre: "Masaco de Plátano y Yuca",
        imagen: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
        descripcion: "Plátano frito machacado con chicharrón crocante o queso fresco amazónico.",
        ingredientes: ["Plátano frito", "Chicharrón de cerdo o queso", "Mortero"],
        lugarRecomendado: "Puestos de desayuno campestre"
      }
    ],
    puntosInteres: [
      {
        nombre: "Parque Machía (Inti Wara Yassi)",
        tipo: "Refugio Silvestre",
        coords: [-16.9780, -65.4190],
        imagen: "https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=600&q=80",
        descripcion: "Santuario de monos araña, capuchinos, tejones y aves tropicales con senderos y miradores."
      },
      {
        nombre: "Parque Nacional Carrasco",
        tipo: "Parque Nacional",
        coords: [-17.0500, -65.4800],
        imagen: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
        descripcion: "Hogar de los Guácharos en cavernas secretas, orquídeas exóticas y selva virgen."
      },
      {
        nombre: "Rafting en Río Espíritu Santo",
        tipo: "Aventura Extrema",
        coords: [-16.9710, -65.4240],
        imagen: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
        descripcion: "Descenso en balsa guiado por rápidos de nivel II y III apto para aventura familiar y adrenalina segura."
      }
    ],
    fiestasTradicionales: ["Festival de la Canción Amazónica", "Feria del Pescado Tropical (Semana Santa)"],
    transporte: "Minibuses rápidos ('Surubíes') desde Av. Oquendo y 9 de Abril (3.5 horas por carretera panorámica)."
  }
];

// Precios base sugeridos por destino (Bs. por persona - Tour Estándar)
const PRECIOS_DEFAULT_BS = {
  'cercado-cochabamba': 110,
  'quillacollo-quillacollo': 120,
  'sacaba-sacaba': 120,
  'ayopaya-independencia': 240,
  'ayopaya-morochata': 170,
  'esteban-arce-tarata': 140,
  'german-jordan-cliza': 140,
  'punata-punata': 150,
  'arani-arani': 160,
  'carrasco-pocona-incallajta': 210,
  'carrasco-totora': 220,
  'campero-aiquile': 250,
  'chapare-villa-tunari': 230
};

function asegurarPreciosEnLista(lista) {
  lista.forEach(item => {
    if (typeof item.precioBaseBs !== 'number' || isNaN(item.precioBaseBs) || item.precioBaseBs <= 0) {
      item.precioBaseBs = PRECIOS_DEFAULT_BS[item.id] || 150;
    }
  });
}

asegurarPreciosEnLista(cochabambaTurismoData);

// Copia inmutable de los destinos base para permitir restablecer
const cochabambaTurismoBase = JSON.parse(JSON.stringify(cochabambaTurismoData));

// Cargar rutas personalizadas desde localStorage si existen
(function cargarRutasGuardadas() {
  try {
    const guardadas = localStorage.getItem('ayopayamanta_rutas_v1');
    if (guardadas) {
      const parsed = JSON.parse(guardadas);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cochabambaTurismoData.length = 0;
        parsed.forEach(r => cochabambaTurismoData.push(r));
        asegurarPreciosEnLista(cochabambaTurismoData);
      }
    }
  } catch (e) {
    console.warn("No se pudieron cargar rutas personalizadas:", e);
  }
})();

function obtenerPreciosPaquetes(ruta) {
  const base = (ruta && ruta.precioBaseBs) ? Number(ruta.precioBaseBs) : 150;
  return {
    'Tour Cultural y Gastronómico': base,
    'Full Day + Guía Bilingüe + Degustación': base + 80,
    'Expedición Aventura 2D/1N (Todo Incluido)': base * 2 + 100
  };
}

function guardarRutasEnStorage() {
  localStorage.setItem('ayopayamanta_rutas_v1', JSON.stringify(cochabambaTurismoData));
}

function restablecerRutasBase() {
  cochabambaTurismoData.length = 0;
  JSON.parse(JSON.stringify(cochabambaTurismoBase)).forEach(r => cochabambaTurismoData.push(r));
  localStorage.removeItem('ayopayamanta_rutas_v1');
}

// ==========================================
// DATOS INSTITUCIONALES - AGENCIA AYOPAYAMANTA
// ==========================================
const ayopayamantaInfo = {
  nombre: "Agencia de Turismo Ayopayamanta",
  propietario: "Hernán Coca",
  origen: "Villa de la Independencia, Provincia Ayopaya – Cochabamba",
  sedeActual: "Ciudad de Cochabamba (Cercado) — Cobertura Departamental",
  historia: "Nacida en Villa de la Independencia (Ayopaya) bajo la iniciativa de Hernán Coca, cuyo nombre en quechua significa «Desde Ayopaya». Tras consolidar el turismo comunitario y ecológico en la zona andina, la agencia se expandió a la ciudad de Cochabamba para conectar las cinco grandes regiones turísticas del departamento.",
  mision: "Ofrecer experiencias turísticas auténticas, seguras y memorables por Cochabamba y sus provincias, revalorizando el patrimonio histórico, natural y gastronómico de cada comunidad.",
  vision: "Consolidar a Ayopayamanta como la agencia de turismo receptivo referente en Cochabamba, integrando la innovación digital con el turismo sostenible y la identidad de sus orígenes en Ayopaya.",
  telefono: "+591 70712345",
  correo: "contacto@ayopayamanta.bo",
  direccion: "Av. Heroínas Esq. San Martín, Cochabamba / Plaza Principal, Independencia"
};

// ==========================================
// EQUIPO OFICIAL Y ROLES (SEGÚN DOCUMENTO)
// ==========================================
const ayopayamantaEquipo = [
  {
    nombre: "Hernán Coca",
    cargo: "Fundador y Gerente General",
    rolSistema: "admin",
    cobertura: "Cochabamba / Independencia",
    funciones: "Dirección estratégica, alianzas con municipios y comunidades, decisiones financieras y supervisión general de calidad.",
    icono: "fa-crown",
    color: "emerald"
  },
  {
    nombre: "Valeria Mendoza Ríos",
    cargo: "Coordinadora de Operaciones y Rutas",
    rolSistema: "operador",
    cobertura: "Sede Cochabamba (Cercado)",
    funciones: "Diseño de itinerarios departamentales, logística de salidas y convenios con hospedajes y restaurantes típicos.",
    icono: "fa-route",
    color: "blue"
  },
  {
    nombre: "Mateo Quispe Mamani",
    cargo: "Guía Turístico Principal (Zona Andina)",
    rolSistema: "guia",
    cobertura: "Independencia y Morochata",
    funciones: "Recorridos por el Cañón Santa Rosa, sitios de la Republiqueta y talleres textiles; guía bilingüe español y quechua.",
    icono: "fa-mountain",
    color: "amber"
  },
  {
    nombre: "Lucía Fernández Vargas",
    cargo: "Guía Cultural y Gastronómica",
    rolSistema: "guia",
    cobertura: "Metropolitana, Valle Alto y Cono Sur",
    funciones: "Circuitos históricos, arqueológicos y gastronómicos en Cercado, Tarata, Cliza, Punata, Arani, Incallajta, Totora y Aiquile.",
    icono: "fa-landmark",
    color: "amber"
  },
  {
    nombre: "Diego Torrico Salazar",
    cargo: "Guía de Ecoturismo y Aventura",
    rolSistema: "guia",
    cobertura: "El Trópico (Chapare / Villa Tunari)",
    funciones: "Rutas de selva, Parque Machía, Parque Carrasco, senderismo y rafting en el Río Espíritu Santo; primeros auxilios.",
    icono: "fa-tree",
    color: "amber"
  },
  {
    nombre: "Camila Rojas Peñaranda",
    cargo: "Atención al Cliente, Reservas y Marketing",
    rolSistema: "operador",
    cobertura: "Sede Cochabamba (Cercado)",
    funciones: "Gestión de reservas y cotizaciones, atención presencial y por WhatsApp, redes sociales y administración de contenidos web.",
    icono: "fa-headset",
    color: "blue"
  },
  {
    nombre: "Ramiro Choque Condori",
    cargo: "Encargado de Transporte y Logística",
    rolSistema: "guia",
    cobertura: "Cobertura Departamental",
    funciones: "Conducción y coordinación de vehículos 4x4, surubíes y minibuses turísticos, mantenimiento preventivo y seguridad vial.",
    icono: "fa-van-shuttle",
    color: "slate"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = cochabambaTurismoData;
}
