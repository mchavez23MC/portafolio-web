# Wellhub DW: del registro transaccional al tablero

**Materia:** Base de Datos II · **Período:** 2026-2 · **Estado:** proyecto grupal documentado.

Wellhub simula un programa de bienestar corporativo. PostgreSQL registra check-ins, reservas y cobros; Pentaho limpia y carga los datos en el almacén, y una aplicación web presenta los indicadores.

## Equipo de trabajo

Mateo Chávez: base transaccional, datos de prueba y catálogos externos. Allan Becerra: modelo dimensional. Bryan Grogan: ETL. Jeremy Llerena: aplicación e integración.

## Capturas / Demo

- [Dashboard del equipo](https://github.com/AlexGamerylo/wellhub-dw-entrega/blob/main/05-documentacion/capturas/jeremy/01_resumen.png).
- [Flujo Pentaho](https://github.com/AlexGamerylo/wellhub-dw-entrega/blob/main/05-documentacion/capturas/bryan/01_job_principal.jpg).
- [Validación de origen e incremental, aporte de Mateo](https://github.com/AlexGamerylo/wellhub-dw-entrega/blob/main/05-documentacion/capturas/mateo/validacion_pentaho.md).

## Funcionalidad y aporte de Mateo

- Preparó la carga transaccional de enero de 2024 a noviembre de 2026 y los catálogos de ubicaciones, actividades, feriados y tipos de cambio.
- Habilitó acceso de lectura para Pentaho sin permisos de escritura y dejó un escenario separado para probar el histórico de diciembre.
- Verificó el efecto del corte `CHECKIN_DESDE`: la lectura de check-ins bajó de 1.031.000 a 31.382 filas, aproximadamente un 97%, en la prueba con datos simulados. La cifra mide filas de esa fuente, no el tiempo total del ETL.
- Hito: [PR #5, implementación OLTP](https://github.com/AlexGamerylo/wellhub-dw/pull/5).

## Tecnologías y ejecución

PostgreSQL 17, SQL, Pentaho, React y Node.js. El [README de entrega](https://github.com/AlexGamerylo/wellhub-dw-entrega#readme) contiene los pasos para reproducir la carga completa, los cambios de diciembre y el dashboard.

## Métricas de progreso

| Indicador | Valor |
| --- | --- |
| Check-ins de prueba al origen antes de diciembre | 1.001.000 filas, incluidos 1.000 reintentos simulados |
| Lecturas de la fuente de check-ins en el incremental | 1.031.000 sin corte explícito; 31.382 con corte |
| Hito verificable | PR #5 fusionado el 13 de diciembre de 2026 |
| Cobertura porcentual | No medida; ver logs y validaciones del proyecto |

## Reflexión y aprendizajes

Un incremento puede terminar con la misma cantidad de hechos y aun así leer datos de más. Medir las filas en el origen permitió comprobar la diferencia, en lugar de deducirla del tiempo total. El siguiente paso sería aplicar y validar un corte equivalente en reservas y cobros.

[Repositorio de entrega](https://github.com/AlexGamerylo/wellhub-dw-entrega) · [Bitácora individual de Mateo](https://github.com/AlexGamerylo/wellhub-dw-entrega/blob/main/05-documentacion/bitacoras/Bitacora_Chavez_Mateo.pdf)
