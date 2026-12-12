# Catálogo, autorización y escritura — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Productores:** investigación estática Developer, revisión Coordinator. No se ejecutaron SQL, login, HTTP de escritura ni migraciones en esta fase. Rutas desde la raíz del proyecto.

## Hechos acreditados en las fuentes disponibles

**Actualización funcional de Clarify, Q-001:** el PO decidió que toda persona
con acceso autorizado vigente al CHAT podrá iniciar y confirmar el alta. Se
reutiliza esa autorización en ambos puntos, sin permiso adicional. Los hallazgos
estáticos siguientes describen el código actual, no una implementación ya
realizada del alta.

| Hallazgo | Fuente recuperable | Límite |
|---|---|---|
| Catálogo de compañías Faro: `security.GeneralCompanies` | `specs/005-explorador-accesos/data-model.md:18`, `research.md:65` | Metadata histórica de DEV: `Id` GUID PK, `Code` único, `Name`, `IsActive`; no es inspección actual del esquema |
| Compañías generales leídas directamente | `../API_dev/DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql:14` y `:23` | Revalida administrador y filtra `IsActive=1`; no detecta por sí solo duplicados inactivos |
| Vínculo separado | `specs/005-explorador-accesos/data-model.md:19` | `CompanyApplications` no debe escribirse al crear una compañía; no demuestra relación de cuentas con compañías generales |
| Política del chat | `../API_dev/Mantarraya.Auth.Api/Services/RagMarVirtualAccessPolicy.cs:8` | `RagMarVirtualAdmin`: autenticado, ELFARO exacto, FARO_ADMIN y exclusión GUEST; no acredita autorización funcional de alta |
| Aplicación de autorización | `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs:15` y `:32`; `Data/RagMarVirtualRepository.cs:16` del mismo proyecto | Política y `AssertFaroAdminAsync` existentes para el flujo del chat |
| Revalidación por SP | `../API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql:9` | Comprueba aplicación/membresía activas, rol vigente, cuenta activa/no eliminada/no bloqueada y activaciones requeridas |
| Contrato anterior de exploración | `specs/005-explorador-accesos/contracts/explorer-chat.md:24` | Consultar/listar, nunca mutar. No constituye aprobación de la nueva escritura |

No se encontró designación verificable de responsable funcional de
`GeneralCompanies`, permiso específico de alta ni endpoint/SP/contrato de
escritura general en las fuentes locales revisadas. Esta búsqueda no acredita
el inventario completo o actual de DEV ni permite afirmar inexistencia absoluta.

## Alta de otro catálogo que debe excluirse

`../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagDataController.cs:739`
expone `POST /api/rag/data/create-company` en RAG-Refacciones.
`Data/RagCartRepository.cs:47` y `:323` del mismo proyecto llaman a
`REFA.CreateCompany`, definido en
`../API_dev/DataBase/REFA.CreateCompany.StoredProcedure.sql:11` y `:49`.
Escribe `REFA.Companies` y no sirve para crear compañías generales de Faro.

Las políticas HINEBA/HINADMIN administran otro dominio; no conceden altas
generales por inferencia. Tampoco basta con que el principal SQL tenga una
capacidad técnica: permiso de conexión y autorización funcional son distintos.

## Reglas de datos no demostradas

**Actualización tras Clarify:** el título de esta sección describe la brecha de
la investigación inicial. Developer ya comprobó metadata DEV y agregados;
la [evidencia preparatoria](../../../handoffs/007-alta-compania-chat/evidence/DEV-metadata-plan-20261207.md)
confirma Code nvarchar(50), Name nvarchar(100), NOT NULL, CI_AS, estado activo
por defecto y UQ global Code. No existe UQ Name. Q-003 exige ahora unicidad
independiente de ambos, recorte de extremos y conservación de escritura.
Los conteos almacenados y LTRIM/RTRIM dieron cero duplicados de cada campo;
se repetirán bajo exclusión de escritura antes de cualquier migración.
Responsable funcional confirmado: PO. Los párrafos siguientes conservan el
contexto inicial y no reemplazan esta actualización ni Q-001..004.

El código es identificador de negocio, separado de la PK. No están acreditados
en el esquema oficial actual: tamaños, formato, generación, normalización,
tratamiento de espacios, mayúsculas/acentos, unicidad de nombre o estado inicial.

`../API_dev/Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs:40` usa un esquema
sintético `Code nvarchar(50)` / `Name nvarchar(100)`. Es evidencia del harness,
no del esquema oficial. Tampoco los tamaños de las columnas temporales de
`Chat_ListEntities` definen los límites físicos de GeneralCompanies.

D-003 exige regla funcional y comprobación posterior de metadata/restricciones.
Un código existente inactivo también cuenta como existente; la SPEC no permite
reactivarlo ni crear otra fila para eludir la restricción.

## Mecanismo de escritura y bloqueo

No hay mecanismo de alta general acreditado y autorizado para ejecutar hoy.
Las opciones que debe resolver D-001 son identificar un mecanismo existente con
contrato/destino/autoridad o aprobar la definición de uno en la API compartida
y SP. D-002 quedó resuelta por Q-001: inicio y aceptación exigen el mismo acceso
autorizado vigente al CHAT, sin un permiso adicional. La política técnica actual
incluye FARO_ADMIN; el criterio funcional aprobado es el acceso al chat.

La operación futura deberá hacer revalidación y unicidad atómicas, aceptar solo
datos de compañía y mantener una identidad idempotente de aceptación vinculada
al resumen vigente. Nombres, firmas, objetos, grants necesarios, compatibilidad
y reversión requieren Plan/Tasks y autorización de alcance; no se han diseñado
ni aplicado migraciones. Asignar aplicaciones o permisos permanece fuera.

El preflight de acceso registrado durante la incorporación de la TRIBU 07
confirmó únicamente identidad `MarVirtualDb_Dev / marvirtual_dev`. No demostró
permisos para una migración ni autoriza escritura. El workflow exige preflight
autenticado y permisos mínimos aplicables antes del trabajo SQL dependiente.

## Huellas de fuentes revisadas

Huellas SHA-256 informadas por Developer en esta investigación:

| Archivo | SHA-256 |
|---|---|
| `RagMarVirtualAccessPolicy.cs` | `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B` |
| `002_RAGMarVirtual_ChatProcedures.sql` | `86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83` |
| `009_SPEC006_GeneralCatalogs.sql` | `286BB776144BF7BE02A14892457BCAA6F0B78AB6B4ACB86B7CB6B9DAD3790E2B` |

No representan candidata, paquete o imagen activa de SPEC007. Developer indicó
Git de API `NO_DISPONIBLE`; no se inicializó repositorio ni se ejecutó Traer.
