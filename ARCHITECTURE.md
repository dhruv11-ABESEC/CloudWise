
# CloudWise – System Architecture

```mermaid
flowchart TD
    A["User / Web Browser"]
    B["Frontend<br/>HTML, CSS, JavaScript"]
    C["Render Web Service"]
    D["Node.js + Express Backend"]
    E["POST /api/estimate"]
    F["POST /api/scenarios"]
    G["GET /api/scenarios/:id"]
    H["GET /api/compare"]
    I[("Neon PostgreSQL")]

    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    D --> H
    F --> I
    G --> I
    H --> I
    E --> D
```

## Cloud Services

| Component | Platform |
|---|---|
| Frontend hosting | Render |
| Backend hosting | Render |
| Database | Neon PostgreSQL |
| Source code | GitHub |
| Charts | Chart.js |

## Application Flow

1. User enters workload details in the frontend.
2. Frontend sends a request to the Express backend.
3. Backend calculates cloud costs and recommendations.
4. Backend simulates elasticity.
5. Saved scenarios are stored in Neon PostgreSQL.
6. Users can retrieve and compare saved scenarios.
7. Results are displayed in the frontend.
