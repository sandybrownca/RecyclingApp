# Material Flow Tracking System

A comprehensive **Material Flow Tracking and Recycling Operations Dashboard** built with **React + TypeScript**, designed to monitor waste intake, processing efficiency, recycled output, carbon impact, and operational alerts across recycling facilities.

---

## Overview

The Material Flow Tracking System provides end-to-end visibility into recycling operations by modeling the full lifecycle of material—from intake to final output—while continuously calculating efficiency, waste loss, and environmental impact.

The application follows a **domain-driven design approach**, separating data storage, business logic, and UI concerns for clarity, scalability, and maintainability.

---

## Core Features

### 1. Waste Intake Management
- Register waste intake batches with:
  - Category (plastic, metal, paper, glass, organic)
  - Weight (kg)
  - Source (e.g., municipal, industrial)
  - Facility and batch tracking
- Supports multiple batches per facility
- Timestamped for historical analysis

### 2. Processing Pipeline Tracking
- Models multi-stage processing:
  - Sorting
  - Cleaning
  - Processing
- Tracks:
  - Input weight
  - Output weight
  - Waste loss per stage
- Enables detailed loss analysis across the pipeline

### 3. Recycled Output Recording
- Records final recycled output per batch
- Captures:
  - Output weight
  - Quality grade (A / B / C)
  - Category and facility
- Used for downstream efficiency and carbon calculations

### 4. Efficiency & Performance Metrics
Automatically calculated metrics include:
- Total input vs total output
- Waste loss (kg)
- Efficiency percentage per batch
- Facility-wide performance aggregation
- Efficiency trend over time

All metrics are computed via a dedicated **MetricsService** to ensure consistent, testable business logic.

### 5. Carbon Impact Estimation
- Calculates estimated CO₂ savings based on material type
- Category-specific carbon factors applied
- Displays total carbon impact per facility
- Included in monthly reporting

### 6. Real-Time Alerting System
Automated alerts generated based on operational thresholds:
- Low efficiency alerts
- High waste loss alerts
- Severity levels:
  - Critical
  - Warning
  - Informational
- Alerts include contextual metrics and timestamps
- Alerts can be dismissed from the UI

### 7. Interactive Dashboard
- Key metrics at a glance:
  - Total waste processed
  - Total recycled output
  - Carbon impact
- Visual analytics using **Recharts**:
  - Pie chart: waste category breakdown
  - Line chart: efficiency trend over time
- Responsive layout optimized for operational monitoring

### 8. Alerts Management Interface
- Dedicated Alerts tab
- Summary statistics by severity
- Detailed alert cards with:
  - Type and severity
  - Batch and category context
  - Associated metrics
- One-click alert dismissal

### 9. Reporting & Compliance
- Auto-generated **monthly recycling report**
- Includes:
  - Total intake and output
  - Overall efficiency
  - Carbon impact summary
  - Category breakdown
- Designed for regulatory and internal compliance reviews

---

## Architecture Overview

### Domain-Driven Design
- Strongly typed domain models (WasteIntake, ProcessingRecord, RecycledOutput, Alert)
- Clear separation between:
  - Data layer (InMemoryDataStore)
  - Business logic (MetricsService)
  - Presentation layer (React components)

### State Strategy
- In-memory data store for fast iteration and demo use
- Manual render invalidation via a refresh token
- Designed to be backend-ready with minimal refactor

---

## Technology Stack

- **Frontend:** React, TypeScript
- **Charts:** Recharts
- **Styling:** Tailwind CSS
- **State Management:** Local in-memory store
- **Architecture:** Service-based, domain-driven design

---

## Current Limitations

- Data is not persisted across page reloads
- Single facility hardcoded for demo purposes
- Alert thresholds are static
- No authentication or role-based access

These are intentional tradeoffs for clarity and extensibility.

---

## Future Enhancements

### Data & Persistence
- Backend API integration (REST or GraphQL)
- Database persistence (PostgreSQL / MongoDB)
- IndexedDB or local storage fallback

### Scalability
- Multi-facility support with comparison dashboards
- Facility-level permissions
- Batch lifecycle history view

### Advanced Analytics
- Predictive efficiency modeling
- Anomaly detection using historical trends
- Cost-savings and ROI estimation
- Downtime and throughput analytics

### Alerts & Automation
- Configurable alert thresholds
- Alert deduplication and escalation rules
- Email / Slack / webhook notifications
- Alert acknowledgment workflows

### UX & Product
- Role-based access (Admin, Operator, Auditor)
- Export reports to PDF / CSV
- Dark mode
- Mobile-friendly operator views

### Engineering Improvements
- Unit tests for MetricsService and alert logic
- Integration tests for data flows
- Replace manual refresh with reactive state (Zustand / Redux)
- Performance optimization for large datasets

---

## Ideal Use Cases

- Recycling facility operations monitoring
- Sustainability and ESG reporting
- Internal process optimization
- Regulatory compliance preparation
- Environmental impact tracking

---

## Summary

The Material Flow Tracking System demonstrates a **production-grade approach to operational monitoring**, combining strong domain modeling, clean business logic, and data-driven UI design. It is intentionally structured to scale from a demo environment into a fully enterprise-ready platform.
