# Gates de publicación y estado de certificación

Un plugin solo puede recibir el estado **Production Assurance Passed** cuando todos los gates aplicables están aprobados sobre el mismo commit y el artefacto publicado coincide con el artefacto probado.

## Gates

1. Manifiesto válido y completo; sin comandos, permisos, GUIs, módulos o APIs sin mapear.
2. Build reproducible y análisis estático aprobados.
3. Suite unitaria y de contratos aprobada.
4. Persistencia, migraciones y recuperación aprobadas cuando apliquen.
5. Arranque y apagado limpios en todas las plataformas declaradas.
6. Escenarios funcionales, permisos y GUIs aprobados.
7. Pruebas negativas, abuso, concurrencia e idempotencia aprobadas.
8. Compatibilidad de dependencias e integraciones aprobada.
9. Rendimiento dentro de umbrales medidos y versionados.
10. Evidencia íntegra, sin tests obligatorios omitidos ni artefactos faltantes.

## Estados

- **Not assessed:** no hay evidencia suficiente.
- **In progress:** pruebas o inventario incompletos.
- **Blocked:** hay fallos o falta infraestructura.
- **Passed:** todos los gates aplicables pasan en el commit evaluado.
- **Expired:** cambió el código, la plataforma o una dependencia relevante después de la evaluación.

## Reglas anti-falsos positivos

- Un job cancelado, skipped o sin reporte no es éxito.
- Una prueba omitida no se cuenta como aprobada.
- Un escenario sin aserciones útiles no cuenta como cobertura.
- Un escenario con cambios de estado sin limpieza aprobada falla.
- Un reporte debe apuntar al SHA exacto del plugin y al SHA del runner.
- Una certificación se invalida al cambiar código, dependencias o configuración relevante.
- No se emite “100% libre de errores”; el resultado es una evaluación reproducible con alcance y limitaciones documentados.

## Evidencia mínima

Guardar reporte consolidado JSON, JUnit XML, logs, matriz de compatibilidad, hashes del JAR y dependencias, métricas de rendimiento y lista de pruebas no aplicables con justificación.

## Gate obligatorio Paper + Spigot

Ningún plugin Bukkit puede recibir **Production Assurance Passed** sin evidencia aprobada en **Paper y Spigot** para el mismo commit y el mismo hash del JAR. Se requiere build/API compatibility, arranque, enable, smoke funcional, permisos, comandos, eventos, GUIs aplicables, integraciones, reload y disable en ambas plataformas. Una matriz incompleta, un job omitido o una prueba Spigot fallida bloquea la publicación certificada.

Purpur es una plataforma adicional cuando se declara. **Velocity solo se permite para el módulo proxy de Source-AnticheatVolt**, con pruebas proxy independientes y adicionales. No se habilita soporte Velocity en los otros siete plugins por ahora. Velocity nunca sustituye Paper o Spigot.
