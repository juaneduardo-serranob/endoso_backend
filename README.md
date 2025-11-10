# Endorse Translator API

Servicio traductor de endosos para la comunicación con el core principal. Transforma JSON plano en formato estructurado según plantillas dinámicas configuradas en base de datos.

## 🚀 Características

- ✅ Transformación de JSON plano a formato estructurado
- ✅ Plantillas dinámicas configurables por producto y tipo de endoso
- ✅ Consulta de plantillas desde SQL Server
- ✅ Validación de campos requeridos
- ✅ Valores por defecto configurables
- ✅ Orden de campos respetado según plantilla
- ✅ Autenticación JWT
- ✅ Versionamiento de API (v1)
- ✅ Dockerizado y listo para despliegue
- ✅ Health check endpoint

## 📋 Requisitos

- Node.js >= 14
- SQL Server (remoto o local)
- npm o yarn

## 🔧 Instalación

1. **Clonar el repositorio** (si aplica)

2. **Instalar dependencias:**
```bash
npm install
```

3. **Configurar variables de entorno:**
```bash
cp .env.example .env
```

Editar `.env` con tus credenciales de base de datos:
```env
DB_HOST=SQL5074.site4now.net
DB_PORT=1433
DB_USERNAME=db_a743a8_interseguro_admin
DB_PASSWORD=interseguro0
DB_DATABASE=db_a743a8_interseguro
JWT_SECRET=tu-secret-key-segura
```

4. **Configurar base de datos:**
```bash
# Ejecutar migraciones (si es necesario)
npm run setup-db

# Poblar plantillas iniciales
npm run seed
```

5. **Probar conexión a BD:**
```bash
npm run test-connection
```

## 🏃 Ejecución

### Desarrollo
```bash
npm start
# o
npm run dev
```

### Producción con Docker
```bash
# Construir imagen
docker build -t endorse-translator .

# Ejecutar con docker-compose
docker-compose up -d

# Ver logs
docker-compose logs -f
```

## 📡 Endpoints

### POST `/api/v1/endorse/translate`
Traduce un endoso de formato plano a formato estructurado.

**Headers:**
```
Authorization: Bearer <token>  (si REQUIRE_AUTH=true)
Content-Type: application/json
```

**Request Body:**
```json
{
  "policyNumber": "0859834",
  "producto": "Rumbo",
  "tipoEndoso": "CambioFrecuencia",
  "frecuencia": "Semestral",
  "moneda": "USD",
  "usuario": "Juan Pérez",
  "fechaSolicitud": "2025-08-27",
  "fechaCliente": "2025-08-27",
  "fechaEfectiva": "2025-08-27",
  "idEnvio": "12345"
}
```

**Response:**
```json
{
  "policyNumber": "0859834",
  "idEnvio": "12345",
  "financialPlansEntity": {
    "description": "Semestral"
  },
  "currency": {
    "description": "USD"
  },
  "productEntity": {
    "description": "Rumbo"
  },
  "eventEntity": {
    "description": "SolicitarEndoso",
    "dynamicData": [
      { "etiqueta": "ProductosVida", "value": "Rumbo" },
      { "etiqueta": "NombreUsuario", "value": "Juan Pérez" },
      ...
    ]
  },
  "eventAppliedEntities": [...],
  "riskUnitEntities": [...],
  "participationEntities": [...]
}
```

### GET `/health`
Health check del servicio.

### POST `/api/v1/auth/token` (solo desarrollo)
Genera un token JWT para testing.

## 🔐 Autenticación JWT

Por defecto, la autenticación está deshabilitada (`REQUIRE_AUTH=false`). Para habilitarla:

1. Establecer `REQUIRE_AUTH=true` en `.env`
2. Obtener token (en desarrollo):
```bash
curl -X POST http://localhost:3000/api/v1/auth/token
```

3. Usar token en requests:
```bash
curl -X POST http://localhost:3000/api/v1/endorse/translate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{...}'
```

## 🗄️ Estructura de Base de Datos

### Tablas

- **Templates**: Plantillas por producto y tipo de endoso
- **DynamicDataConfigs**: Configuración de campos dinámicos (orden, valores por defecto, requeridos)
- **EventAppliedConfigs**: Configuración de eventos aplicados (orden)

### Diagrama ER

```
Templates (1) ----< (N) DynamicDataConfigs
Templates (1) ----< (N) EventAppliedConfigs
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Test de conexión a BD
npm run test-connection
```

## 🧱 Arquitectura por Capas

| Capa        | Descripción |
|-------------|-------------|
| **Routes**  | Reciben las solicitudes HTTP y las enrutan al controlador correspondiente. Se configuran en `src/routes/index.js`. |
| **Controller** | Coordina la petición: valida DTOs, invoca servicios y construye la respuesta (`src/controllers/EndorseController`). |
| **Service** | Contiene la lógica de negocio. La interfaz `src/services/endorseService.js` define el contrato y la implementación `src/services/endorseServiceImpl.js` lo cumple. |
| **Entity / DTO** | Modelan la data que fluye entre capas y definen reglas de validación (`src/entity`). |
| **Repository** | Encapsula el acceso a datos mediante TypeORM (`src/repository/templateRepositoryImpl.js`). |
| **Mapper** | Transforma DTOs planos en estructuras listas para el core principal (`src/mappers/EndorseMapper.js`). |
| **Integration / Publisher** | Preparado para futuras integraciones externas o eventos asincrónicos. |
| **Test** | Pruebas unitarias y de integración ubicadas en `test/`. |

> **SOLID aplicado**
> - **S**ingle Responsibility: cada clase tiene una responsabilidad clara (controller, service, mapper, repository).  
> - **O**pen/Closed: nuevas reglas de mapeo o repositorios pueden añadirse extendiendo las implementaciones existentes sin modificar su contrato.  
> - **L**iskov Substitution: `EndorseServiceImpl` extiende el contrato `EndorseService`, garantizando intercambiabilidad.  
> - **I**nterface Segregation: los controladores conocen solo el contrato `EndorseService`, no detalles de la implementación.  
> - **D**ependency Inversion: las dependencias (repositorio y mapper) se inyectan en el servicio y este se inyecta en el controlador, facilitando pruebas y reemplazos.

## 📦 Scripts Disponibles

- `npm start` - Inicia el servidor
- `npm run dev` - Inicia el servidor en modo desarrollo
- `npm test` - Ejecuta tests
- `npm run seed` - Pobla la BD con plantillas iniciales
- `npm run setup-db` - Configura la base de datos
- `npm run test-connection` - Prueba la conexión a BD

## 🐳 Docker

### Construir imagen
```bash
docker build -t endorse-translator .
```

### Ejecutar contenedor
```bash
docker run -p 3000:3000 \
  -e DB_HOST=tu-host \
  -e DB_USERNAME=tu-user \
  -e DB_PASSWORD=tu-pass \
  -e DB_DATABASE=tu-db \
  endorse-translator
```

### Docker Compose
```bash
docker-compose up -d
```

## 🔄 Versionamiento

El API está versionado:
- `/api/v1/endorse/translate` - Versión actual
- `/endorse/translate` - Ruta legacy (deprecated)

## 🛡️ Seguridad

- Autenticación JWT configurable
- Validación de entrada
- Manejo seguro de errores
- Variables de entorno para credenciales
- Usuario no root en Docker

## 📝 Extensibilidad

Para agregar un nuevo producto/tipo de endoso:

1. Insertar registro en tabla `Templates`
2. Insertar configuraciones en `DynamicDataConfigs` y `EventAppliedConfigs`
3. Ejecutar seed o insertar manualmente

**No es necesario modificar código** - todo se configura desde la BD.

## 🏗️ Arquitectura

```
src/
├── config/          # Configuraciones (BD, etc.)
├── controllers/     # Controladores (EndorseController)
├── entity/          # Entidades TypeORM y DTOs
├── mappers/         # Mappers de transformación
├── plugins/         # Plugins Hapi (JWT, etc.)
├── repository/      # Repositorios (TemplateRepository)
├── routes/          # Definición de rutas
├── services/        # Lógica de negocio
└── server.js        # Punto de entrada
```

## 📄 Licencia

Este proyecto es parte de la iniciativa Evolution (Endosos Sencillos).

## 🤝 Contribución

1. Crear rama feature
2. Implementar cambios
3. Ejecutar tests
4. Crear pull request

## 📞 Soporte

Para problemas o preguntas, contactar al equipo del SQUAD periférico.
