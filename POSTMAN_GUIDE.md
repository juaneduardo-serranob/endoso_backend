# Guía para Probar el Servicio en Postman

## 🚀 Configuración Inicial

### 1. Iniciar el Servidor

Asegúrate de que el servidor esté corriendo:

```bash
npm start
```

El servidor debería estar disponible en: `http://localhost:3000`

---

## 📡 Endpoints Disponibles

### 1. POST `/api/v1/endorse/translate`

**Endpoint principal para traducir endosos**

#### Configuración en Postman:

**Método:** `POST`

**URL:**

```
http://localhost:3000/api/v1/endorse/translate
```

**Headers:**

```
Content-Type: application/json
```

**Si la autenticación está habilitada (`REQUIRE_AUTH=true`), agrega:**

```
Authorization: Bearer <tu-token-jwt>
```

**Body (raw JSON):**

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

#### Respuesta Exitosa (200):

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
      {
        "etiqueta": "ProductosVida",
        "value": "Rumbo"
      },
      {
        "etiqueta": "NombreUsuario",
        "value": "Juan Pérez"
      },
      {
        "etiqueta": "NumeroPolizaEndoso",
        "value": "0859834"
      },
      {
        "etiqueta": "TipoEndosoPol",
        "value": "CambioFrecuencia"
      },
      {
        "etiqueta": "ResponsableAtencion",
        "value": "SAC"
      },
      {
        "etiqueta": "EndosoModifPrima",
        "value": "Si"
      },
      {
        "etiqueta": "InicioVigenciaEndoso",
        "value": "Default"
      },
      {
        "etiqueta": "TipoVigenciaEndoso",
        "value": ""
      },
      {
        "etiqueta": "EndososSimplesSACRumbo",
        "value": "TES008"
      },
      {
        "etiqueta": "FechaSolicitud",
        "value": "2025-08-27"
      },
      {
        "etiqueta": "FechaCliente",
        "value": "2025-08-27"
      },
      {
        "etiqueta": "FechaEfectiva",
        "value": "2025-08-27"
      }
    ]
  },
  "eventAppliedEntities": [
    {
      "description": "SolicitarEndoso",
      "orderEvent": 1,
      "required": true
    },
    {
      "description": "AprobarEndoso",
      "orderEvent": 2,
      "required": true
    }
  ],
  "riskUnitEntities": [
    {
      "insuranceObjectEntities": [
        {
          "insuranceObjectNumber": "1",
          "coverageEntities": [],
          "participationEntities": []
        }
      ],
      "plansEntity": {
        "description": "PlanRumbo"
      },
      "riskUnitNumber": "1"
    }
  ],
  "participationEntities": []
}
```

#### Respuesta de Error (400):

```json
{
  "error": "Validación fallida: Producto es requerido, PolicyNumber es requerido",
  "statusCode": 400,
  "timestamp": "2025-11-09T13:45:00.000Z"
}
```

---

### 2. GET `/health`

**Health check del servicio**

#### Configuración en Postman:

**Método:** `GET`

**URL:**

```
http://localhost:3000/health
```

**Headers:** No requiere headers especiales

**Respuesta (200):**

```json
{
  "status": "ok",
  "timestamp": "2025-11-09T13:45:00.000Z",
  "service": "endorse-translator"
}
```

---

### 3. POST `/api/v1/auth/token` (Solo Desarrollo)

**Genera un token JWT para testing**

**Nota:** Solo disponible cuando `NODE_ENV !== 'production'`

#### Configuración en Postman:

**Método:** `POST`

**URL:**

```
http://localhost:3000/api/v1/auth/token
```

**Headers:**

```
Content-Type: application/json
```

**Body (opcional):**

```json
{
  "user": "test-user",
  "scope": ["user"]
}
```

**Respuesta (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 📝 Pasos para Probar en Postman

### Paso 1: Crear una Nueva Request

1. Abre Postman
2. Clic en "New" → "HTTP Request"
3. O usa el atajo `Ctrl+N` (Windows) / `Cmd+N` (Mac)

### Paso 2: Configurar el Endpoint Principal

1. **Método:** Selecciona `POST` del dropdown
2. **URL:** Ingresa `http://localhost:3000/api/v1/endorse/translate`
3. **Headers Tab:**
   - Agrega: `Content-Type` = `application/json`

### Paso 3: Configurar el Body

1. Ve a la pestaña **Body**
2. Selecciona **raw**
3. En el dropdown de la derecha, selecciona **JSON**
4. Pega el siguiente JSON:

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

### Paso 4: Enviar la Request

1. Clic en el botón **Send**
2. Deberías ver la respuesta estructurada en el panel inferior

---

## 🧪 Casos de Prueba

### Caso 1: Request Válido

Usa el JSON del ejemplo anterior. Debería retornar `200 OK` con la estructura completa.

### Caso 2: Campos Faltantes

Elimina algún campo requerido (ej: `producto`). Debería retornar `400 Bad Request` con mensaje de error.

### Caso 3: Template No Encontrado

Cambia `producto` a un valor que no existe en BD (ej: `"ProductoInexistente"`). Debería retornar `404 Not Found`.

### Caso 4: Health Check

Prueba `GET http://localhost:3000/health` para verificar que el servicio esté corriendo.

---

## 🔐 Autenticación (Si está habilitada)

Si `REQUIRE_AUTH=true` en tu `.env`:

1. Primero obtén un token:

   - `POST http://localhost:3000/api/v1/auth/token`
   - Copia el `token` de la respuesta

2. Agrega el header en tu request principal:
   - Header: `Authorization`
   - Value: `Bearer <tu-token>`

---

## 📋 Colección de Postman

Puedes crear una colección en Postman con estos endpoints:

1. **Endorse Translator API**
   - `POST /api/v1/endorse/translate` (Principal)
   - `GET /health` (Health Check)
   - `POST /api/v1/auth/token` (Obtener Token)

---

## ⚠️ Troubleshooting

### Error: "ECONNREFUSED"

- Verifica que el servidor esté corriendo: `npm start`
- Verifica que el puerto 3000 esté disponible

### Error: "Template no encontrado"

- Ejecuta el seed: `npm run seed`
- Verifica que exista un template para el producto/tipoEndoso que estás usando

### Error: "401 Unauthorized"

- Si la autenticación está habilitada, necesitas un token válido
- Obtén un token con `POST /api/v1/auth/token`

### Error: "Validación fallida"

- Verifica que todos los campos requeridos estén presentes
- Verifica el formato de las fechas (YYYY-MM-DD)

---

## 📞 Información Adicional

- **Puerto por defecto:** 3000
- **Host:** localhost (0.0.0.0 para acceso externo)
- **Base de datos:** SQL Server (configurada en `.env`)
- **Versionamiento:** API v1 (`/api/v1/...`)
