# API testing with Python, Pytest and BDD

## English

**Goal.** Demonstrate maintainable API automation against a real independent demo application, not a mocked response service.

**Architecture.** FastAPI exposes seven orders routes; SQLite persists orders. HTTPX resource clients separate transport from assertions. Pytest fixtures start Uvicorn on an OS-assigned loopback port with an isolated database per test. Business lifecycle scenarios use executable Gherkin with pytest-bdd (14 cases); 46 direct Pytest cases cover smoke, contracts, boundaries and persistence. The server is restarted in the persistence test.

**Risks and strategy.** Validate CRUD, calculated integer-cent totals, strict request fields, invalid and missing data, state transitions, terminal order immutability, failure responses (404, 409, 422) and persistence. Use observable HTTP responses; no mocks or direct database assertions.

**Setup.** Clone the [project repository](https://github.com/jdelarosavaldez/qa-api-pytest), use Python 3.12, and from its root run:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m pytest -W error --junitxml=reports/junit.xml
```

On Windows PowerShell, activate with `.venv\\Scripts\\Activate.ps1`. No manual server startup is needed. Use `-m bdd`, `-m smoke` or `-m contract` for targeted execution.

**Verified CI evidence.** [GitHub Actions run #2](https://github.com/jdelarosavaldez/qa-api-pytest/actions/runs/52651894488) on main, commit [26d627f](https://github.com/jdelarosavaldez/qa-api-pytest/commit/26d627f8ec66a49da95b2c30f8addde26848891c), 2026-12-30 UTC. Python 3.12.16, Pytest 8.4.2:

| Total | Passed | Failed | Errors | Skipped | Test duration |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 60 | 60 | 0 | 0 | 0 | 16.34 s |

The Actions run summary and its JUnit artifact `api-test-junit-1` (ID 18199872523, 30-day retention) were verified. See [current CI runs](https://github.com/jdelarosavaldez/qa-api-pytest/actions/workflows/api-tests.yml) for updated evidence.

**Limitations.** Local synthetic data; no public deployment, production traffic, authentication, security, load, or concurrency testing. Direct dependencies are pinned, not all transitive dependencies. This is behavioral coverage, not a code-coverage measurement or retrospective TDD. The portfolio shows a dated snapshot, not a live feed.

## Español

**Objetivo.** Demostrar automatización de API mantenible sobre una aplicación demo independiente y real, sin respuestas simuladas.

**Arquitectura.** FastAPI expone siete rutas de órdenes; SQLite conserva los datos. Los clientes HTTPX por recurso separan el transporte de las assertions. Los fixtures de Pytest inician Uvicorn en un puerto local asignado por el sistema, con una base aislada por prueba. Los 14 casos de negocio usan Gherkin ejecutable con pytest-bdd; 46 casos directos de Pytest cubren smoke, contratos, límites y persistencia. La prueba de persistencia reinicia el servidor.

**Riesgos y estrategia.** Validar CRUD, totales calculados en centavos enteros, campos estrictos, datos inválidos o ausentes, transiciones de estado, inmutabilidad de órdenes terminales, errores (404, 409, 422) y persistencia. Evaluar respuestas HTTP observables, sin mocks ni assertions directas en la base de datos.

**Reproducción.** Clonar el [repositorio](https://github.com/jdelarosavaldez/qa-api-pytest), usar Python 3.12 y ejecutar los comandos de la sección inglesa. Para selección específica, usar `-m bdd`, `-m smoke` o `-m contract`. No es necesario iniciar el servidor manualmente.

**Evidencia de CI.** [Ejecución #2 de GitHub Actions](https://github.com/jdelarosavaldez/qa-api-pytest/actions/runs/52651894488), rama main, commit [26d627f](https://github.com/jdelarosavaldez/qa-api-pytest/commit/26d627f8ec66a49da95b2c30f8addde26848891c), 2026-12-30 UTC. 60 aprobadas, 0 fallidas, 0 errores y 0 omitidas en 16.34 s. Se verificaron el resumen de Actions y el artefacto JUnit (retención de 30 días). Consultar [ejecuciones actuales](https://github.com/jdelarosavaldez/qa-api-pytest/actions/workflows/api-tests.yml) para evidencia actualizada.

**Limitaciones.** Datos sintéticos locales, sin despliegue público, tráfico de producción, autenticación, pruebas de seguridad, carga o concurrencia. Dependencias directas fijadas, sin lockfile transitivo. Es cobertura de comportamiento, no medición de cobertura de código ni TDD retrospectivo. El portafolio muestra una captura fechada, no un feed en vivo.
