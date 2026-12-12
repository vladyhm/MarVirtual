# T003 — preflight de integración SECRET→@Browser

- **Rol/fecha:** Tester TRIBU 07, 2026-12-07 America/Mexico_City.
- **Alcance:** solo identificar capacidades de este runtime. No se leyeron secretos ni credenciales, no hubo login, navegación, cambio de sesión, consulta/alta API ni escrituras.
- **Integraciones disponibles:** inspección de metadatos de herramientas con filtro `secret|vault|browser|iab`; no aparece lector de SECRET ni integración que entregue SECRET→@Browser. CUA sí está expuesto.
- **Inventario CUA:** hay Chrome extensión de perfil personal. Su inventario contiene un tab Faro, pero se excluyó por instrucción expresa; no se enlazó ni inspeccionó. No aparece navegador `iab` aislado.
- **Intento seguro:** `cua.getBrowser({id:"iab"})`.
- **Error exacto:** `Browser is not available: iab`.
- **Resultado:** integración SECRET→@Browser no disponible en este runtime. No se abrió DEV `/login`; autenticación y permiso efectivo de A-CHAT/A-SIN-CHAT: **NO COMPROBADOS**.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar integración aislada @Browser/iab accesible a Tester y un lector autorizado SECRET→@Browser | PO / custodio de SECRET y navegador | BLOCKED; CUA informa exactamente `Browser is not available: iab`; no se identificó integración segura de entrega | Exponer ambas integraciones al runtime Tester, sin revelar secretos en chat/logs; confirmar disponibilidad |
| Reanudar T003 en DEV QA | Tester TRIBU 07 | Pendiente de iab y flujo seguro de credenciales | Abrir solo `/login`; verificar A-CHAT y A-SIN-CHAT en sesiones separadas, identidad por alias y permiso CHAT, sin guardar ni exponer valores |

