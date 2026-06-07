# Guia per crear dades de prova amb Postman

Aquesta guia explica com crear un usuari i vols de prova per poder provar l'aplicació FlightBoard.

## Requisits previs

- Docker Desktop obert i corrent
- El projecte llançat amb `docker-compose up -d`
- Postman instal·lat
- El backend accessible a `http://localhost:4000`

---

## 1. Crear un usuari

**Mètode:** `POST`  
**URL:** `http://localhost:4000/api/v1/auth/register`  
**Body → raw → JSON:**

```json
{
  "name": "Quim",
  "email": "quim@example.com",
  "password": "Password123!",
  "birthday": "2000-01-01T00:00:00Z"
}
```

**Resposta esperada:** `201 Created`

```json
{
  "message": "User registered successfully",
  "data": {
    "id": "...",
    "name": "Quim",
    "email": "quim@example.com",
    ...
  }
}
```

---

## 2. Fer login per obtenir el token

**Mètode:** `POST`  
**URL:** `http://localhost:4000/api/v1/auth/login`  
**Body → raw → JSON:**

```json
{
  "email": "quim@example.com",
  "password": "Password123!"
}
```

**Resposta esperada:** `200 OK`

```json
{
  "message": "Login successful",
  "data": {
    "id": "...",
    "email": "quim@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

> ⚠️ **Important:** Copia el token complet, el necessitaràs per crear vols.

---

## 3. Crear un vol

**Mètode:** `POST`  
**URL:** `http://localhost:4000/api/v1/flights`

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | `Bearer <token_complet>` |

> ⚠️ El valor ha de ser `Bearer ` (amb espai) seguit del token. No repeteixis la paraula "Authorization".

**Body → raw → JSON:**

```json
{
  "origin": "BCN",
  "destination": "MAD",
  "time_departure": "2026-06-10T10:00:00Z",
  "status": "on-time"
}
```

**Valors vàlids per `status`:**
- `on-time`
- `delayed`
- `cancelled`
- `boarding`
- `departed`

**Resposta esperada:** `201 Created`

```json
{
  "message": "Flight created successfully",
  "data": {
    "id": "...",
    "origin": "BCN",
    "destination": "MAD",
    "time_departure": "2026-06-10T10:00:00.000Z",
    "status": "on-time",
    ...
  }
}
```

---

## 4. Verificar els vols creats

**Mètode:** `GET`  
**URL:** `http://localhost:4000/api/v1/flights`

No necessita token. Hauries de veure tots els vols creats.

---

## Errors comuns

| Error | Causa | Solució |
|-------|-------|---------|
| `401 Unauthorized` / `Invalid token` | Token caducat o mal copiat | Torna a fer login i copia el token sencer |
| `400 Bad Request` - status must be one of... | El valor de status usa `_` en lloc de `-` | Usa `on-time` (amb guió) no `on_time` |
| `Connection refused` | El backend no està corrent | Executa `docker-compose up -d` |
