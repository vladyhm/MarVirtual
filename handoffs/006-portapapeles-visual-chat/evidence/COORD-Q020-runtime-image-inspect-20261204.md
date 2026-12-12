# T056 / Chat68 — identidad de la imagen API en ejecución

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Productor:** PO; revisión Coordinator. Lectura únicamente.

## Resultado devuelto por el PO

Comando ejecutado en Terminal de Mac:

```sh
docker inspect --format 'image={{.Config.Image}} imageId={{.Image}}' mantarraya-dev
```

Salida saneada:

```text
image=mantarraya-dev:mac-arm64 imageId=sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615
```

La imagen activa tiene el mismo image ID que el manifest registrado por Development para el último `Enviar` de la API fix13/caso48: `sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615`. Development confirmó que desde ese envío no hubo otro `Enviar`; el paquete pin5 se dejó en `Preparar` únicamente.

## Dictamen de atribución

La API que atendió el retest focal es atribuible a fix13 por coincidencia exacta del manifest en runtime. Tester puede cotejar las diez respuestas ya guardadas con su expected y emitir PASS/FAIL por contenido. No repetir consultas; HTTP 200 por sí solo no constituye PASS.

Este resultado no crea `faro-control-accesos` v5 ni cambia el pin actual del API, que sigue en v4. La autoría v5 depende de un operador existente autorizado en el proyecto Foundry.
