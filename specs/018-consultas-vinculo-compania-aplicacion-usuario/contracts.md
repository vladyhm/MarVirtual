# Contrato de lectura — SPEC 018

El chat existente acepta preguntas sobre vínculos explícitos. La intención interna COMPANY_APPLICATION_USER_LINK usa los filtros CompanyQuery, ApplicationQuery y SubjectQuery (usuario). Al menos uno es obligatorio. SQL valida sesión administrativa Faro y devuelve compañía, usuario y aplicación del mismo vínculo activo. No modifica el contrato anterior COMPANY_APPLICATION_USER.

Pregunta de comprobación del PO: «dime a que aplicacion y a que compañía esta vinculado el usuario operador2@rutto.com». El resultado debe mostrar los pares reales de compañía y aplicación del usuario, sin cruces. Si no hay vínculo activo, informarlo.
