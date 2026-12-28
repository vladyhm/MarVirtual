# SPEC 018 — Consultas del vínculo compañía, aplicación y usuario

**Estado** CLOSED por excepción expresa del PO · L3. Ver A-018-01 y A-018-02. QA independiente parcial.

## Objetivo
Consultar en el chat el vínculo explícito registrado en `security.UserCompanyApplications` desde cualquiera de sus tres entidades. No inferir pertenencia a partir de `ApplicationUsers` o `Users.CompanyId`.

## Historias y aceptación
- US1 Consultar compañía y aplicación de un usuario identificado. Mostrar pares registrados y activos, conservando el contexto de cada aplicación.
- US2 Consultar usuarios de una compañía y aplicación, aplicaciones y usuarios de una compañía, compañías y usuarios de una aplicación, y las consultas inversas con filtros opcionales. Agrupar por las identidades reales sin mezclar triples.
- US3 Resolver nombres, códigos y correos dinámicamente, con sinónimos registrados del chat. Ante ambigüedad pedir selección; ante ausencia de vínculo informar que no hay vínculos activos. Una consulta de compañía sin contexto suficiente no debe inventar pertenencia.

## Reglas
- Fuente del vínculo `security.UserCompanyApplications`, con compañía general, aplicación y usuario activos y relaciones base activas. Respetar autorización administrativa Faro en servidor.
- Distinguir consultas de vínculo explícito de consultas de habilitación general existentes. La membresía por aplicación sola no acredita vínculo a compañía.
- Admitir origen usuario, compañía o aplicación y solicitar una identidad si falta. Un filtro adicional limita resultados. No escribir ni crear tablas, roles o membresías.
- Conservar las consultas previas no relacionadas. Sin producción. Publicación DEV de cambios API/SP sujeta a aprobación del paquete.
