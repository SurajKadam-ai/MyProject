# Cross-Module Integration Guide

## Overview
This guide explains how to use the newly implemented HRIS and Workflow Orchestrator modules for end-to-end applicant tracking system integration.

## Table of Contents
1. [HRIS Integration](#hris-integration)
2. [Workflow Orchestrator](#workflow-orchestrator)
3. [Frontend Integration Points](#frontend-integration-points)
4. [API Examples](#api-examples)
5. [Testing Scenarios](#testing-scenarios)

---

## HRIS Integration

### Purpose
The HRIS Integration module provides access to department and employee master data, enabling job requisitions to pull valid departments, hiring managers, recruiters, and interviewers from the HR system.

### Available Endpoints

#### 1. Get All Departments
```http
GET /api/v1/hris/departments
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "dept-001",
      "name": "Engineering",
      "code": "ENG",
      "isActive": true
    },
    {
      "id": "dept-002",
      "name": "Human Resources",
      "code": "HR",
      "isActive": true
    }
    // ... more departments
  ]
}
```

**Use Case:** Populate department dropdown in Job Requisition form

---

#### 2. Get Active Employees
```http
GET /api/v1/hris/employees?role=recruiter&department=Engineering
Authorization: Bearer {token}
```

**Query Parameters:**
- `role` (optional): Filter by role (admin, hr_manager, recruiter, interviewer, hiring_manager)
- `department` (optional): Filter by department name

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "user-123",
      "employeeId": "user-123",
      "firstName": "John",
      "lastName": "Doe",
      "fullName": "John Doe",
      "email": "john.doe@company.com",
      "department": "Engineering",
      "role": "recruiter",
      "isActive": true
    }
  ]
}
```

---

#### 3. Get Hiring Managers
```http
GET /api/v1/hris/hiring-managers
Authorization: Bearer {token}
```

**Use Case:** Populate requisition owner dropdown in Job Requisition form

---

#### 4. Get Recruiters
```http
GET /api/v1/hris/recruiters
Authorization: Bearer {token}
```

**Use Case:** Populate recruiter dropdown in Job Requisition form

---

#### 5. Get Interviewers
```http
GET /api/v1/hris/interviewers
Authorization: Bearer {token}
```

**Use Case:** Populate interviewer dropdown in Interview Scheduling form

---

#### 6. Validate Employee
```http
GET /api/v1/hris/validate/employee/{employeeId}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "employeeId": "user-123",
    "isValid": true,
    "isActive": true
  }
}
```

---

#### 7. Validate Department
```http
POST /api/v1/hris/validate/department
Authorization: Bearer {token}
Content-Type: application/json

{
  "department": "Engineering"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "department": "Engineering",
    "isValid": true
  }
}
```

---

#### 8. Sync Departments (Admin Only)
```http
POST /api/v1/hris/sync/departments
Authorization: Bearer {token}
```

**Role Required:** admin, hr_manager

---

#### 9. Sync Employees (Admin Only)
```http
POST /api/v1/hris/sync/employees
Authorization: Bearer {token}
```

**Role Required:** admin, hr_manager

---

## Workflow Orchestrator

### Purpose
The Workflow Orchestrator manages the end-to-end application lifecycle with automatic status propagation across Candidate, Application, and Job Requisition entities.

### Workflow Stages
1. **New** → Initial application
2. **Screening** → Candidate screening phase
3. **Interview** → Interview rounds
4. **Offer** → Offer extended
5. **Pre-Onboarding** → Offer accepted, preparing for joining
6. **Joined** → Candidate has joined (hired)
7. **Rejected** → Application rejected
8. **Withdrawn** → Candidate withdrew

### Available Endpoints

#### 1. Initiate Workflow
```http
POST /api/v1/workflow/initiate
Authorization: Bearer {token}
Content-Type: application/json

{
  "candidateId": "cand-001",
  "jobRequisitionId": "job-001",
  "source": "Career Site"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow initiated successfully",
  "data": {
    "success": true,
    "applicationId": "app-123",
    "currentStage": "New",
    "nextStage": "Screening"
  }
}
```

**Automatic Actions:**
- Creates application with status "applied"
- Sets candidate status to "In Progress"
- Logs workflow initiation in audit trail

---

#### 2. Transition to Stage
```http
POST /api/v1/workflow/{applicationId}/transition
Authorization: Bearer {token}
Content-Type: application/json

{
  "newStage": "Interview"
}
```

**Valid Stages:** New, Screening, Interview, Offer, Pre-Onboarding, Joined, Rejected, Withdrawn

**Response:**
```json
{
  "success": true,
  "message": "Workflow transitioned successfully",
  "data": {
    "success": true,
    "applicationId": "app-123",
    "oldStage": "Screening",
    "newStage": "Interview",
    "currentStatus": "interviewing"
  }
}
```

**Automatic Actions:**
- Updates application status based on stage
- Updates candidate status (e.g., "Interview Scheduled")
- Logs transition in audit trail
- Propagates status across related entities

---

#### 3. Complete Screening
```http
POST /api/v1/workflow/{applicationId}/screening
Authorization: Bearer {token}
Content-Type: application/json

{
  "decision": "shortlist",
  "feedback": "Strong technical background, good cultural fit",
  "reason": "Meets all requirements"
}
```

**Decisions:**
- `shortlist` - Move to interview stage
- `reject` - Reject application
- `hold` - Put on hold

**Response:**
```json
{
  "success": true,
  "message": "Screening completed successfully",
  "data": {
    "success": true,
    "decision": "shortlist",
    "applicationId": "app-123"
  }
}
```

---

#### 4. Complete Interview
```http
POST /api/v1/workflow/interview/{interviewId}/complete
Authorization: Bearer {token}
Content-Type: application/json

{
  "recommendation": "select",
  "feedback": "Excellent problem-solving skills",
  "rating": 5,
  "finalRound": true,
  "reason": "Strong technical and cultural fit"
}
```

**Recommendations:**
- `select` - Select candidate (if finalRound: true, moves to Offer stage)
- `proceed` - Proceed to next round
- `reject` - Reject candidate
- `hold` - Put on hold

**Response:**
```json
{
  "success": true,
  "message": "Interview completed successfully",
  "data": {
    "success": true,
    "interviewId": "int-456",
    "recommendation": "select"
  }
}
```

**Automatic Actions (if finalRound: true and recommendation: select):**
- Moves application to Offer stage
- Updates candidate status to "Offered"
- Logs interview completion

---

#### 5. Accept Offer
```http
POST /api/v1/workflow/{applicationId}/offer/accept
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Offer accepted successfully",
  "data": {
    "success": true,
    "applicationId": "app-123",
    "status": "offer_accepted"
  }
}
```

**Automatic Actions:**
- Moves to Pre-Onboarding stage
- Updates candidate status to "Offered"
- Logs offer acceptance

---

#### 6. Complete Joining
```http
POST /api/v1/workflow/{applicationId}/joining
Authorization: Bearer {token}
Content-Type: application/json

{
  "actualJoiningDate": "2024-10-15"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Joining completed successfully",
  "data": {
    "success": true,
    "applicationId": "app-123",
    "status": "joined"
  }
}
```

**Automatic Actions:**
- Moves to Joined stage (workflow complete)
- Updates candidate status to "Hired"
- Updates application status to "hired"
- Increments job requisition `filledPositions` by 1
- **Auto-closes job requisition if all positions filled**
- Logs joining completion

---

#### 7. Reject Application
```http
POST /api/v1/workflow/{applicationId}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Skills do not match requirements"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application rejected successfully",
  "data": {
    "success": true,
    "applicationId": "app-123",
    "status": "rejected"
  }
}
```

**Automatic Actions:**
- Moves to Rejected stage (terminal)
- Updates candidate status to "Rejected"
- Logs rejection with reason

---

#### 8. Withdraw Application
```http
POST /api/v1/workflow/{applicationId}/withdraw
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Accepted offer from another company"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application withdrawn successfully",
  "data": {
    "success": true,
    "applicationId": "app-123",
    "status": "withdrawn"
  }
}
```

**Automatic Actions:**
- Moves to Withdrawn stage (terminal)
- Updates candidate status to "Withdrawn"
- Logs withdrawal with reason

---

#### 9. Get Workflow Status
```http
GET /api/v1/workflow/{applicationId}/status
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "applicationId": "app-123",
    "currentStage": "Interview",
    "nextStage": "Offer",
    "status": "interviewing",
    "candidate": {
      "id": "cand-001",
      "name": "John Doe",
      "status": "Interview Scheduled"
    },
    "jobRequisition": {
      "id": "job-001",
      "jobTitle": "Senior Software Engineer",
      "status": "Approved"
    },
    "interviews": [
      {
        "id": "int-456",
        "status": "completed",
        "scheduledDate": "2024-09-25T10:00:00",
        "recommendation": "proceed"
      }
    ],
    "timeline": [
      {
        "date": "2024-09-20T08:00:00",
        "action": "create",
        "details": "{\"stage\":\"New\",\"message\":\"Application workflow initiated\"}",
        "user": "user-123"
      }
    ]
  }
}
```

---

#### 10. Get Workflow Timeline
```http
GET /api/v1/workflow/{applicationId}/timeline
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-09-25T14:30:00",
      "action": "update",
      "details": "{\"oldStage\":\"Screening\",\"newStage\":\"Interview\"}",
      "user": "user-123"
    },
    {
      "date": "2024-09-20T08:00:00",
      "action": "create",
      "details": "{\"stage\":\"New\",\"message\":\"Application workflow initiated\"}",
      "user": "user-123"
    }
  ]
}
```

---

## Frontend Integration Points

### 1. Job Requisition Form
**File:** `frontend/src/pages/jobRequisitions/CreateJobRequisitionPage.jsx`

**Changes Needed:**
```javascript
// Replace hardcoded department dropdown with HRIS data
useEffect(() => {
  const fetchDepartments = async () => {
    const response = await api.get('/hris/departments');
    setDepartments(response.data.data);
  };
  fetchDepartments();
}, []);

// Replace requisition owner dropdown with hiring managers
useEffect(() => {
  const fetchHiringManagers = async () => {
    const response = await api.get('/hris/hiring-managers');
    setHiringManagers(response.data.data);
  };
  fetchHiringManagers();
}, []);

// Replace recruiter dropdown with recruiters from HRIS
useEffect(() => {
  const fetchRecruiters = async () => {
    const response = await api.get('/hris/recruiters');
    setRecruiters(response.data.data);
  };
  fetchRecruiters();
}, []);
```

---

### 2. Interview Scheduling Form
**File:** `frontend/src/pages/interviews/CreateInterviewPage.jsx`

**Changes Needed:**
```javascript
// Replace interviewer dropdown with interviewers from HRIS
useEffect(() => {
  const fetchInterviewers = async () => {
    const response = await api.get('/hris/interviewers');
    setInterviewers(response.data.data);
  };
  fetchInterviewers();
}, []);
```

---

### 3. Application Details Page - Workflow Tab
**File:** `frontend/src/pages/applications/ApplicationDetailsPage.jsx`

**New Features to Add:**

#### A. Workflow Status Indicator
```javascript
// Add workflow status component
const WorkflowStatus = ({ applicationId }) => {
  const [workflowStatus, setWorkflowStatus] = useState(null);

  useEffect(() => {
    const fetchWorkflowStatus = async () => {
      const response = await api.get(`/workflow/${applicationId}/status`);
      setWorkflowStatus(response.data.data);
    };
    fetchWorkflowStatus();
  }, [applicationId]);

  return (
    <div className="workflow-status">
      <h3>Workflow Progress</h3>
      <div className="stages">
        <Stage name="New" active={workflowStatus?.currentStage === 'New'} />
        <Stage name="Screening" active={workflowStatus?.currentStage === 'Screening'} />
        <Stage name="Interview" active={workflowStatus?.currentStage === 'Interview'} />
        <Stage name="Offer" active={workflowStatus?.currentStage === 'Offer'} />
        <Stage name="Pre-Onboarding" active={workflowStatus?.currentStage === 'Pre-Onboarding'} />
        <Stage name="Joined" active={workflowStatus?.currentStage === 'Joined'} />
      </div>
      <p>Next Stage: {workflowStatus?.nextStage || 'Complete'}</p>
    </div>
  );
};
```

#### B. Workflow Timeline
```javascript
// Add workflow timeline component
const WorkflowTimeline = ({ applicationId }) => {
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    const fetchTimeline = async () => {
      const response = await api.get(`/workflow/${applicationId}/timeline`);
      setTimeline(response.data.data);
    };
    fetchTimeline();
  }, [applicationId]);

  return (
    <div className="workflow-timeline">
      <h3>Workflow History</h3>
      <ul className="timeline">
        {timeline.map((event, index) => (
          <li key={index} className="timeline-item">
            <div className="date">{new Date(event.date).toLocaleString()}</div>
            <div className="action">{event.action}</div>
            <div className="details">{JSON.parse(event.details).message}</div>
          </li>
        ))}
      </ul>
    </div>
  );
};
```

#### C. Workflow Actions
```javascript
// Add workflow action buttons based on current stage
const WorkflowActions = ({ applicationId, currentStage }) => {
  const handleCompleteScreening = async (decision) => {
    await api.post(`/workflow/${applicationId}/screening`, {
      decision,
      feedback: feedbackText,
      reason: reasonText
    });
    // Refresh application data
  };

  const handleTransition = async (newStage) => {
    await api.post(`/workflow/${applicationId}/transition`, {
      newStage
    });
    // Refresh application data
  };

  const handleAcceptOffer = async () => {
    await api.post(`/workflow/${applicationId}/offer/accept`);
    // Refresh application data
  };

  const handleCompleteJoining = async (joiningDate) => {
    await api.post(`/workflow/${applicationId}/joining`, {
      actualJoiningDate: joiningDate
    });
    // Refresh application data
  };

  // Render appropriate buttons based on currentStage
  if (currentStage === 'Screening') {
    return (
      <>
        <Button onClick={() => handleCompleteScreening('shortlist')}>
          Shortlist for Interview
        </Button>
        <Button onClick={() => handleCompleteScreening('reject')} variant="destructive">
          Reject
        </Button>
        <Button onClick={() => handleCompleteScreening('hold')} variant="outline">
          Put on Hold
        </Button>
      </>
    );
  }

  if (currentStage === 'Offer') {
    return (
      <Button onClick={handleAcceptOffer}>
        Mark Offer as Accepted
      </Button>
    );
  }

  if (currentStage === 'Pre-Onboarding') {
    return (
      <Button onClick={() => handleCompleteJoining(selectedDate)}>
        Mark as Joined
      </Button>
    );
  }

  // ... other stage actions
};
```

---

### 4. Interview Details Page
**File:** `frontend/src/pages/interviews/InterviewDetailsPage.jsx`

**Changes Needed:**
```javascript
// Add complete interview functionality using workflow endpoint
const handleCompleteInterview = async (formData) => {
  await api.post(`/workflow/interview/${interviewId}/complete`, {
    recommendation: formData.recommendation, // 'select', 'proceed', 'reject', 'hold'
    feedback: formData.feedback,
    rating: formData.rating,
    finalRound: formData.finalRound,
    reason: formData.reason
  });

  // Navigate back to application details
  navigate(`/applications/${application.id}?tab=interviews`);
};
```

---

### 5. Candidate Mapping Page
**File:** `frontend/src/pages/candidateMapping/CandidateMappingPage.jsx`

**Enhancement:**
```javascript
// Use workflow initiation instead of direct application creation
const handleMapCandidates = async (jobRequisitionId, candidateIds) => {
  // For each candidate, initiate workflow
  const results = await Promise.all(
    candidateIds.map(candidateId =>
      api.post('/workflow/initiate', {
        candidateId,
        jobRequisitionId,
        source: 'recruiter-mapping'
      })
    )
  );

  // Show success message with workflow details
};
```

---

## API Examples

### Complete End-to-End Flow

#### Step 1: Create Job Requisition with HRIS Data
```javascript
// Fetch departments
const departments = await api.get('/hris/departments');

// Fetch hiring managers
const hiringManagers = await api.get('/hris/hiring-managers');

// Create job requisition
await api.post('/job-requisitions', {
  jobTitle: 'Senior Software Engineer',
  department: 'Engineering', // From HRIS
  requisitionOwner: 'user-123', // From HRIS hiring managers
  // ... other fields
});
```

#### Step 2: Map Candidate to Job
```javascript
// Initiate workflow
const response = await api.post('/workflow/initiate', {
  candidateId: 'cand-001',
  jobRequisitionId: 'job-001',
  source: 'Career Site'
});

const applicationId = response.data.data.applicationId;
// applicationId: "app-123"
// Candidate status automatically updated to "In Progress"
```

#### Step 3: Complete Screening
```javascript
await api.post(`/workflow/${applicationId}/screening`, {
  decision: 'shortlist',
  feedback: 'Strong technical skills, good communication',
  reason: 'Meets all technical requirements'
});

// Application automatically moved to Interview stage
// Candidate status updated to "Screening"
```

#### Step 4: Schedule Interview
```javascript
// Fetch interviewers from HRIS
const interviewers = await api.get('/hris/interviewers');

// Schedule interview
await api.post('/interviews', {
  applicationId: applicationId,
  interviewerId: 'user-456', // From HRIS
  scheduledDate: '2024-10-05 14:00:00',
  duration: 60,
  type: 'technical',
  location: 'Conference Room A'
});
```

#### Step 5: Complete Interview
```javascript
await api.post(`/workflow/interview/${interviewId}/complete`, {
  recommendation: 'select',
  feedback: 'Excellent problem-solving skills',
  rating: 5,
  finalRound: true
});

// Application automatically moved to Offer stage
// Candidate status updated to "Offered"
```

#### Step 6: Accept Offer
```javascript
await api.post(`/workflow/${applicationId}/offer/accept`);

// Application moved to Pre-Onboarding stage
```

#### Step 7: Complete Joining
```javascript
await api.post(`/workflow/${applicationId}/joining`, {
  actualJoiningDate: '2024-11-01'
});

// Application status: "hired"
// Candidate status: "Hired"
// Job requisition filledPositions incremented by 1
// Job requisition automatically closed if all positions filled
```

---

## Testing Scenarios

### Test Scenario 1: HRIS Department Integration
**Objective:** Verify departments are pulled from HRIS module

1. Login as HR Manager
2. Navigate to Create Job Requisition
3. Click on Department dropdown
4. Verify dropdown shows departments from `/api/v1/hris/departments`
5. Verify departments include: Engineering, HR, Finance, Sales, Marketing, Operations, Product, IT, Legal, Customer Success

**Expected Result:** ✅ All 10 departments displayed in dropdown

---

### Test Scenario 2: HRIS Employee Integration
**Objective:** Verify hiring managers and recruiters are pulled from employee master

1. Login as HR Manager
2. Navigate to Create Job Requisition
3. Click on Requisition Owner dropdown
4. Verify dropdown shows users with role "hiring_manager" from `/api/v1/hris/hiring-managers`
5. Click on Recruiter dropdown
6. Verify dropdown shows users with roles "hr_manager" and "recruiter" from `/api/v1/hris/recruiters`

**Expected Result:** ✅ Only active employees with appropriate roles displayed

---

### Test Scenario 3: End-to-End Workflow
**Objective:** Verify complete workflow with status propagation

1. Create job requisition (status: "Approved", numberOfPositions: 2)
2. Map candidate to job via `/api/v1/workflow/initiate`
3. Verify:
   - Application created with status "applied"
   - Candidate status updated to "In Progress"
   - Audit log created
4. Complete screening via `/api/v1/workflow/{applicationId}/screening` with decision "shortlist"
5. Verify:
   - Application stage: "Interview"
   - Application status: "interviewing"
   - Candidate status: "Screening"
6. Schedule and complete interview via `/api/v1/workflow/interview/{interviewId}/complete` with recommendation "select" and finalRound: true
7. Verify:
   - Application stage: "Offer"
   - Application status: "offer"
   - Candidate status: "Offered"
8. Accept offer via `/api/v1/workflow/{applicationId}/offer/accept`
9. Verify:
   - Application stage: "Pre-Onboarding"
10. Complete joining via `/api/v1/workflow/{applicationId}/joining`
11. Verify:
    - Application stage: "Joined"
    - Application status: "hired"
    - Candidate status: "Hired"
    - Job requisition filledPositions: 1 (incremented)
12. Repeat steps 2-11 for second candidate
13. Verify:
    - Job requisition filledPositions: 2
    - Job requisition status: "Closed" (automatically closed)

**Expected Result:** ✅ All status propagations work correctly, job auto-closes when filled

---

### Test Scenario 4: Workflow Timeline
**Objective:** Verify audit trail captures all workflow actions

1. Complete Test Scenario 3 for one candidate
2. Navigate to application details page
3. Call `/api/v1/workflow/{applicationId}/timeline`
4. Verify timeline includes:
   - Workflow initiated
   - Screening completed
   - Interview scheduled
   - Interview completed
   - Offer accepted
   - Joining completed

**Expected Result:** ✅ All workflow actions logged with timestamps and user details

---

### Test Scenario 5: Role-Based Access Control
**Objective:** Verify permissions work across HRIS and Workflow modules

1. Login as Interviewer
2. Attempt to access `/api/v1/hris/sync/departments`
3. Verify: ❌ Access denied (requires admin/hr_manager)
4. Attempt to access `/api/v1/workflow/initiate`
5. Verify: ❌ Access denied (requires applications:create permission)
6. Attempt to complete interview `/api/v1/workflow/interview/{interviewId}/complete`
7. Verify: ✅ Access allowed (interviewers have interviews:update permission)

**Expected Result:** ✅ RBAC enforced consistently across all endpoints

---

### Test Scenario 6: Status Rejection Flow
**Objective:** Verify rejection workflow and status propagation

1. Create application via workflow initiation
2. Complete screening with decision "reject" and reason "Skills mismatch"
3. Verify:
   - Application stage: "Rejected"
   - Application status: "rejected"
   - Candidate status: "Rejected"
   - Rejection reason stored
   - Audit log created
4. Verify no further workflow transitions allowed (terminal state)

**Expected Result:** ✅ Rejection handled correctly with proper status propagation

---

### Test Scenario 7: Withdrawal Flow
**Objective:** Verify candidate withdrawal workflow

1. Create application and progress to Interview stage
2. Withdraw application via `/api/v1/workflow/{applicationId}/withdraw` with reason "Accepted another offer"
3. Verify:
   - Application stage: "Withdrawn"
   - Application status: "withdrawn"
   - Candidate status: "Withdrawn"
   - Withdrawal reason stored
   - Audit log created
4. Verify no further workflow transitions allowed (terminal state)

**Expected Result:** ✅ Withdrawal handled correctly with proper status propagation

---

## Error Handling

### Common Errors and Solutions

#### Error: "Application not found"
**Cause:** Invalid applicationId
**Solution:** Verify applicationId exists using `/api/v1/applications/{id}`

#### Error: "Candidate not found" or "Job requisition not found"
**Cause:** Invalid candidateId or jobRequisitionId
**Solution:** Verify IDs exist before initiating workflow

#### Error: "Employee not found" or "Employee is not active"
**Cause:** Invalid employeeId or inactive employee
**Solution:** Use `/api/v1/hris/validate/employee/{id}` to check before assignment

#### Error: "Invalid department"
**Cause:** Department name doesn't exist in HRIS
**Solution:** Use `/api/v1/hris/departments` to get valid departments

#### Error: "Permission denied"
**Cause:** User doesn't have required permissions
**Solution:** Check user role and required permissions for endpoint

---

## Best Practices

1. **Always use workflow endpoints** for status changes instead of direct updates
2. **Fetch HRIS data** for dropdowns instead of hardcoding options
3. **Validate employee/department data** before saving
4. **Display workflow timeline** on application details page for transparency
5. **Show workflow progress** indicator on application cards
6. **Log all user actions** using audit endpoints
7. **Handle terminal states** (Rejected, Withdrawn, Joined) - disable further actions
8. **Auto-refresh data** after workflow actions to show updated statuses
9. **Show loading states** during workflow transitions
10. **Provide clear error messages** when workflow transitions fail

---

## Support

For issues or questions about integration:
1. Check Swagger API documentation: http://localhost:5000/api-docs
2. Review audit logs: `/api/v1/audit`
3. Check backend logs for detailed error messages
4. Verify JWT token is valid and user has required permissions

---

**Document Version:** 1.0
**Last Updated:** 2024-09-30
**Authors:** ATS Development Team
