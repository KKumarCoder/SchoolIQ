# SCHOOLIQ ATTENDANCE MODULE - IMPLEMENTATION EXECUTION PLAN

## PHASE 0: AUDIT COMPLETE ✅

### Repository Architecture Discovered:
- **Framework**: NestJS 12.0.1 (Backend) + Next.js 16.4.5 (Frontend)
- **Database**: Neon Serverless PostgreSQL via Prisma 6.4.1
- **Existing Module**: `attendance` module exists with partial implementation
- **Multi-tenant**: Full tenant isolation architecture in place

### Existing Attendance Infrastructure:
✅ **Database Models** (Already in Prisma schema):
- `Tenant` (schoolId, campus, settings)
- `Student` (with qrTokenHash for QR security)
- `Section`, `Class`, `AcademicSession`
- `Guardian` (parent contacts)
- `AttendanceDevice`
- `AttendanceEvent` (raw device events)
- `DailyAttendance` (consolidated daily status)
- `AttendancePolicy` (school rules)
- `AttendanceHoliday`
- `StudentLeaveRequest` + `AttendanceCorrectionRequest`
- `StaffAttendance`
- `TenantMembership` (RBAC with roles)
- `HardwareConfig`
- `DeviceSyncLog`
- `AttendanceAlertAck`

✅ **Backend Services** (Partial - in `attendance.service.ts`):
- Class/section roster retrieval
- Daily attendance marking (bulk)
- Student attendance history
- Settings management
- Staff attendance
- Leave management (create, review, cancel)
- Correction requests (create, review)
- Kiosk punch ingestion
- Calendar/holidays
- Basic reports + CSV export
- Dashboard summaries
- Alert system

✅ **Frontend Pages** (12 pages exist in `/app/attendance/`):
- Main dashboard (`page.tsx`)
- Student attendance (`student/`, `students/`)
- Staff attendance (`staff/`)
- Student leaves (`student-leaves/`)
- Corrections (`corrections/`)
- Alerts (`alerts/`)
- Calendar (`calendar/`)
- Register (`register/`)
- Kiosk (`kiosk/`)
- Reports (`reports/`)
- Settings (`settings/`)

### Critical Missing Features (Must Implement):

❌ **Period-Wise Attendance System**
- No `PeriodAttendance` model
- No timetable integration
- No subject-wise tracking
- No period register UI

❌ **Attendance Finalization Workflow**
- No state machine (DRAFT → SUBMITTED → FINALIZED)
- No automatic finalization scheduler
- No reopening workflow

❌ **Device Integration Architecture**
- No vendor adapter pattern
- No Posiflow T-6900 USB scanner integration
- No Realtime PRO 304 Mini biometric sync
- No device health monitoring
- No retry/error handling for device sync

❌ **Campus Movement Engine**
- Kiosk exists but needs:
  - Entry/exit tracking
  - Early departure authorization
  - Movement history
  - Parent notification integration

❌ **Advanced Analytics**
- No class-wise comparison charts
- No trend analysis
- No low attendance predictions
- No teacher submission tracking

❌ **Background Processing**
- No scheduled jobs (finalization, notifications, sync)
- No queue system
- No retry mechanism

❌ **Parent Portal**
- No parent-facing attendance view
- No attendance notifications in parent dashboard

❌ **QR Security Enhancement**
- qrTokenHash exists but no:
  - QR code generation API
  - Token rotation endpoint
  - Revocation workflow

---

## IMPLEMENTATION PHASES

### PHASE 1: DATABASE SCHEMA EXTENSIONS ⏳
**Goal**: Add missing models for period-wise attendance, finalization states, device management

**Tasks**:
1. Add `PeriodAttendance` model
2. Add `AttendanceSession` model (for finalization workflow)
3. Add `Timetable`, `Period`, `TeacherAllocation` models
4. Add `StudentMovement` model
5. Add `AttendanceNotification` model
6. Add finalization state fields to relevant models
7. Create migration
8. Test migration safely

**Deliverables**:
- Updated `schema.prisma`
- Migration file
- Migration execution log

---

### PHASE 2: PERIOD-WISE ATTENDANCE ENGINE ⏳
**Goal**: Complete period/subject-wise attendance tracking

**Backend Tasks**:
1. Create `TimetableService`
2. Create `PeriodAttendanceService`
3. Add period attendance DTOs
4. Add period attendance endpoints
5. Add validation rules
6. Add authorization checks
7. Add period-to-daily aggregation logic

**Frontend Tasks**:
1. Create Period Attendance UI
2. Create Timetable Viewer
3. Create Period Register
4. Add teacher period assignment view
5. Add subject-wise reports

---

### PHASE 3: ATTENDANCE FINALIZATION STATE MACHINE ⏳
**Goal**: Implement hybrid finalization workflow

**Tasks**:
1. Add state transition logic
2. Create finalization service
3. Add validation rules (completeness checks)
4. Add automatic finalization scheduler
5. Add reopening workflow
6. Add admin override capabilities
7. Add audit trail for all state changes

---

### PHASE 4: DEVICE INTEGRATION ARCHITECTURE ⏳
**Goal**: Build vendor-agnostic device adapter layer

**Tasks**:
1. Create `DeviceAdapter` interface
2. Create `PosiflowUSBAdapter` (keyboard wedge)
3. Create `RealtimeBiometricAdapter` (if API available)
4. Create `DeviceSyncService`
5. Add idempotency handling
6. Add device health monitoring
7. Add manual sync triggers
8. Add error queue and retry logic
9. Create device management UI

---

### PHASE 5: CAMPUS MOVEMENT & GATE ENGINE ⏳
**Goal**: Complete entry/exit tracking with authorization

**Tasks**:
1. Create `MovementService`
2. Add early departure authorization workflow
3. Add movement history tracking
4. Add gate operator kiosk enhancements
5. Add parent notification triggers
6. Add emergency exit override

---

### PHASE 6: BACKGROUND JOBS & NOTIFICATIONS ⏳
**Goal**: Implement automated processing

**Tasks**:
1. Add job scheduler (using existing NestJS patterns)
2. Create finalization job
3. Create notification dispatch job
4. Create device sync job
5. Create absence alert job
6. Create low attendance alert job
7. Add retry and error handling

---

### PHASE 7: ADVANCED ANALYTICS & REPORTS ⏳
**Goal**: Build comprehensive analytics engine

**Tasks**:
1. Create analytics aggregation queries
2. Add trend analysis
3. Add predictive alerts
4. Add teacher submission tracking
5. Add comparative dashboards
6. Add data visualization
7. Enhance existing reports

---

### PHASE 8: QR SECURITY & DEVICE FEATURES ⏳
**Goal**: Complete QR token lifecycle

**Tasks**:
1. Add QR generation API
2. Add QR code PDF export
3. Add token rotation
4. Add revocation workflow
5. Add bulk QR generation
6. Add QR scanning validation

---

### PHASE 9: TESTING & VALIDATION ⏳
**Goal**: Comprehensive test coverage

**Tasks**:
1. Unit tests for all new services
2. Integration tests for workflows
3. E2E tests for critical paths
4. Load testing for device ingestion
5. Security testing (tenant isolation)
6. Regression testing (existing features)

---

### PHASE 10: DOCUMENTATION & DEPLOYMENT ⏳
**Goal**: Production readiness

**Tasks**:
1. API documentation
2. Admin user guide
3. Teacher user guide
4. Device setup guide
5. Deployment checklist
6. Environment variable documentation
7. Migration guide

---

## CURRENT STATUS: STARTING PHASE 1

**Next Steps**:
1. Extend Prisma schema with period attendance models
2. Create safe migration
3. Test migration in development
4. Proceed to Phase 2

---

## ACCEPTANCE CRITERIA TRACKING

### Core Requirements:
- [ ] Daily attendance (EXISTS ✅ - needs finalization)
- [ ] Period-wise attendance (NOT IMPLEMENTED ❌)
- [ ] Staff attendance (EXISTS ✅ - needs enhancements)
- [ ] Leave management (EXISTS ✅ - working well)
- [ ] Correction workflow (EXISTS ✅ - working well)
- [ ] Device integration (PARTIAL ⚠️ - needs adapters)
- [ ] Campus movement (PARTIAL ⚠️ - needs workflow)
- [ ] Finalization workflow (NOT IMPLEMENTED ❌)
- [ ] Analytics (BASIC ✅ - needs enhancement)
- [ ] Reports (BASIC ✅ - needs advanced reports)
- [ ] Background jobs (NOT IMPLEMENTED ❌)
- [ ] Parent notifications (NOT IMPLEMENTED ❌)
- [ ] QR security (PARTIAL ⚠️ - qrTokenHash exists, needs API)

### Technical Requirements:
- [x] Multi-tenant isolation
- [x] RBAC enforcement
- [x] Audit logging
- [ ] Automated testing
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Production deployment ready

---

**Last Updated**: Implementation Starting
**Estimated Completion**: 10 phases (systematic implementation)
