
# CloudWise – Cloud Cost Optimizer and Recommendation System

## 1. Project Overview

CloudWise is a cloud cost optimization and recommendation web application developed for the Fundamental Cloud Computing Hackathon.

It helps users analyze their workload, compare cloud service costs, understand cloud deployment models, and simulate how cloud resources scale according to traffic.

The application calculates monthly costs for IaaS, PaaS, SaaS, and on-premise infrastructure.

## 2. Problem Statement

Problem Statement 2 – CloudWise.

The objective is to help users select a suitable cloud solution by analyzing their workload requirements, infrastructure needs, storage, data transfer, and traffic patterns.

## 3. Main Features

- Workload analysis using users, storage, data transfer, and traffic.
- College ERP and food delivery traffic templates.
- Custom 24-hour traffic input.
- Cloud service and deployment recommendations.
- Monthly cost comparison of five infrastructure options.
- Elasticity simulation with a one-hour scale-up delay.
- Over-provisioning waste and scaling savings calculation.
- Save workload scenarios in a cloud database.
- Share scenarios using unique URLs.
- Compare two saved scenarios.
- REST API for workload estimation.

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Charts | Chart.js |
| Backend | Node.js and Express.js |
| Database | Neon PostgreSQL |
| Backend Hosting | Render |
| Source Code | GitHub |

## 5. Cloud Architecture

```mermaid
flowchart TD
    A[User / Web Browser]
    B[HTML, CSS and JavaScript]
    C[Render Web Service]
    D[Node.js and Express Backend]
    E[Estimate API]
    F[Scenario API]
    G[Compare API]
    H[Neon PostgreSQL Database]

    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    F <--> H
    G <--> H
    E --> D
```

## 6. Cloud Services Used

### Render
Hosts the Node.js and Express application, including the frontend and backend.

### Neon PostgreSQL
Stores saved workload scenarios, calculation results, and scenario information.

### GitHub
Stores the project source code and supports deployment through repository integration.

### Chart.js
Displays traffic and elasticity simulation charts in the frontend.

## 7. System Parameters

All system parameters are maintained in:

`src/config/config.js`

| Parameter | Value |
|---|---:|
| Target utilization | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Small VM capacity | 100 requests/second |
| Medium VM capacity | 200 requests/second |
| Large VM capacity | 400 requests/second |
| Small VM price | ₹4/hour |
| Medium VM price | ₹8/hour |
| Large VM price | ₹16/hour |
| Reserved discount | 40% |
| PaaS price | ₹6/hour |
| SaaS price | ₹150/user/month |
| Storage price | ₹2/GB-month |
| Data transfer price | ₹5/GB |

The fictional ABES Cloud rate card is used for cost calculations.

## 8. Cost Calculation

CloudWise calculates monthly costs for:

1. On-demand IaaS
2. Reserved IaaS
3. PaaS
4. SaaS
5. On-premise

Each option displays:

- Compute cost
- Storage cost
- Data transfer cost
- Total monthly cost

The on-premise calculation spreads the server purchase cost over 36 months and adds monthly maintenance. Additional servers are assumed when required to meet peak traffic.

## 9. Recommendation Rules

### Service Model

- IaaS is recommended when OS-level control is required.
- PaaS is recommended when OS-level control is not required.

### Deployment Model

- Private Cloud is recommended when data must stay on campus.
- Public Cloud is recommended when data does not need to stay on campus.

Traffic, storage, transfer, and user count are also considered in the cost calculations.

## 10. Elasticity Simulation

The simulator calculates the number of instances required for every hour.

It compares:
- Required instances
- Provisioned instances
- Fixed provisioning at peak demand
- Over-provisioning waste percentage
- Monthly scaling savings
- SLA breach hours caused by scale-up delay

The simulation uses 70% target utilization and a one-hour scale-up delay.

## 11. REST API Documentation

### Health Check

GET `/health`

Checks whether the application is running.

### Estimate Workload

POST `/api/estimate`

Accepts workload information and returns cost calculations, recommendations, and scaling results.

Example request:

```json
{
  "users": 100,
  "storage": 50,
  "transfer": 100,
  "osControl": "yes",
  "campusData": "no",
  "traffic": [20,15,10,10,15,25,50,100,180,250,300,350,380,350,300,280,250,220,180,140,100,70,40,25]
}
```

### Save Scenario

POST `/api/scenarios`

Saves a workload and its results in Neon PostgreSQL.

### Retrieve Scenario

GET `/api/scenarios/:id`

Retrieves a previously saved scenario.

### Compare Scenarios

GET `/api/compare?id1=SCENARIO_ID_1&id2=SCENARIO_ID_2`

Compares two saved scenarios.

### Share Scenario

GET `/scenario/:id`

Opens the frontend for a saved scenario.

## 12. Local Setup Instructions

1. Clone the GitHub repository.
2. Install Node.js.
3. Open the project folder in VS Code.
4. Install dependencies:

```bash
npm install
```

5. Create a `.env` file:

```env
PORT=3000
DATABASE_URL=your_neon_database_connection_string
```

6. Start the development server:

```bash
npm run dev
```

7. Open:

`http://localhost:3000`

## 13. Important Project Links

- Live Application: https://cloudwise-vgsq.onrender.com
- Health API: https://cloudwise-vgsq.onrender.com/health
- GitHub Repository: https://github.com/dhruv11-ABESEC/CloudWise

## 14. Deployment and Cost

The project uses the free service plans selected for Render and Neon, subject to their respective free-tier limits and policies.

No paid cloud infrastructure is intentionally required for the current deployment.

## 15. Future Improvements

- More advanced SaaS recommendation rules.
- Break-even analysis for cloud and on-premise infrastructure.
- Mixed reserved and on-demand cloud plans.
- PDF report generation.
- Improved workload recommendation logic.

## 16. Declaration

This project was developed individually for the Fundamental Cloud Computing Hackathon.

AI tools were used for assistance during development, debugging, and documentation. The project implementation and final submission have been reviewed by the student.
