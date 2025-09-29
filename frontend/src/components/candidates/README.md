# Candidate List Screen Module

## 📋 Overview

The Candidate List Screen is a comprehensive module for managing candidate data in the ATS system. It provides filtering, searching, sorting, and action capabilities for recruiters to efficiently manage candidate profiles.

## 🎯 Core Functionality

### ✅ Implemented Features

#### 1. **Search & Filter Options**
- **Candidate Name**: Search by first name or last name
- **Email/Contact**: Search by email address or phone number
- **Source**: Filter by recruitment source (Referral, Job Board, Agency, etc.)
- **Experience Range**: Filter by minimum and maximum years of experience
- **Skills**: Multi-select skills filtering (comma-separated)
- **Status**: Filter by candidate status (New, Active, Screening, etc.)
- **Location**: Search by current or preferred location

#### 2. **Candidate List Table**
- **Candidate ID**: Auto-generated unique identifier (last 8 characters displayed)
- **Full Name**: Clickable link to candidate profile
- **Email & Phone**: Contact information with icons
- **Source**: Color-coded badges for different sources
- **Status**: Status badges with appropriate colors
- **Job Mappings**: Shows mapped job requisitions (ID + Title)
- **Experience**: Formatted years of experience
- **Skills**: Shows first 3 skills with "+X more" indicator
- **Location**: Current location with preferred location
- **Resume**: Download/view button (if available)
- **Dates**: Date added and last updated
- **Actions**: View, Edit, Delete buttons with business rule validation

#### 3. **Row Actions**
- **View Profile**: Navigate to detailed candidate view
- **Edit Profile**: Navigate to candidate edit form
- **Delete Candidate**: Delete with business rule validation

#### 4. **Business Rules**
- ✅ Candidate ID is system-generated and unique
- ✅ Delete protection for mapped/active candidates
- ✅ Status transition validation
- ✅ Complete profile validation
- ✅ Audit trail logging for all actions

## 🏗️ File Structure

```
frontend/src/components/candidates/
├── CandidateFilters.jsx          # Filter and search component
├── CandidateTable.jsx            # Main table component
├── CandidateBusinessRules.js     # Business logic and validation
└── README.md                     # This documentation

frontend/src/pages/candidates/
└── CandidatesPage.jsx            # Main page component

frontend/src/store/slices/
└── candidatesSlice.js            # Redux state management
```

## 🧩 Component Architecture

### 1. **CandidatesPage.jsx** (Main Container)
```jsx
const CandidatesPage = () => {
  // State management with Redux
  // Data fetching with useEffect
  // Stats calculation
  // Error handling
  // Pagination logic

  return (
    <div>
      <Header />
      <StatsCards />
      <CandidateFilters />
      <CandidateTable />
      <Pagination />
    </div>
  )
}
```

### 2. **CandidateFilters.jsx** (Filter Component)
```jsx
const CandidateFilters = () => {
  // Local form state
  // Filter application logic
  // Clear filters functionality
  // Active filter count

  return <FilterCard />
}
```

### 3. **CandidateTable.jsx** (Table Component)
```jsx
const CandidateTable = ({ candidates, loading }) => {
  // Sorting logic
  // Action handlers (view, edit, delete)
  // Business rule validation
  // Responsive table design

  return <ResponsiveTable />
}
```

### 4. **CandidateBusinessRules.js** (Business Logic)
```javascript
// Validation functions
export const canDeleteCandidate = (candidate) => { ... }
export const validateCandidateData = (data) => { ... }
export const isValidStatusTransition = (current, new) => { ... }
export const getAllowedActions = (candidate) => { ... }

// Utility functions
export const generateCandidateId = () => { ... }
export const formatCandidateName = (candidate) => { ... }
export const getStatusDisplayInfo = (status) => { ... }
```

## 📊 Redux State Management

### State Structure
```javascript
{
  candidates: [],           // List of candidates
  currentCandidate: null,   // Selected candidate
  loading: false,           // Loading state
  error: null,             // Error state
  pagination: {            // Pagination info
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  },
  filters: {               // Applied filters
    search: '',
    email: '',
    source: '',
    minExperience: '',
    maxExperience: '',
    skills: '',
    status: '',
    location: ''
  }
}
```

### Actions
- `fetchCandidates(params)` - Fetch candidates with filters/pagination
- `fetchCandidateById(id)` - Fetch single candidate
- `createCandidate(data)` - Create new candidate
- `updateCandidate({id, data})` - Update candidate
- `deleteCandidate(id)` - Delete candidate
- `setFilters(filters)` - Update filter state

## 🎨 UI/UX Features

### Design System
- **shadcn/ui components**: Consistent design language
- **Tailwind CSS**: Responsive styling
- **Lucide React icons**: Consistent iconography
- **Color-coded badges**: Visual status/source indicators

### Responsive Design
- **Mobile-first approach**: Works on all screen sizes
- **Horizontal scrolling**: Table scrolls on mobile
- **Collapsible filters**: Space-efficient on small screens
- **Touch-friendly buttons**: Appropriate sizing for mobile

### Accessibility
- **ARIA labels**: Screen reader support
- **Keyboard navigation**: Full keyboard accessibility
- **Focus management**: Proper focus indicators
- **Color contrast**: WCAG compliant colors

## 🛡️ Business Rules Implementation

### Delete Protection
```javascript
const canDeleteCandidate = (candidate) => {
  // Cannot delete if:
  // 1. Mapped to job requisitions
  // 2. Has active applications
  // 3. Currently in active workflow

  return { canDelete: boolean, reason: string }
}
```

### Status Transitions
```javascript
const statusFlow = {
  'new': ['active', 'screening', 'rejected', 'on-hold'],
  'active': ['screening', 'rejected', 'on-hold', 'inactive'],
  // ... other transitions
}
```

### Profile Completeness
```javascript
const isProfileComplete = (candidate) => {
  // Checks required fields
  // Returns completion score
  // Lists missing fields
}
```

## 🧪 Testing

### Test Data
- Run `npm run comprehensive-test-data` to populate test candidates
- 8 diverse candidates with different statuses and locations
- Various skill sets and experience levels
- Different recruitment sources

### Test Scenarios
1. **Filter Testing**
   - Search by name, email, phone
   - Filter by source, status, location
   - Experience range filtering
   - Skills filtering
   - Clear filters functionality

2. **Table Testing**
   - Sorting by different columns
   - Responsive design on different screen sizes
   - Action buttons functionality
   - Business rule validation

3. **Business Rules Testing**
   - Delete protection for mapped candidates
   - Status transition validation
   - Profile completeness checking

## 🚀 Future Enhancements

### Phase 2 Features
- [ ] **Bulk Actions**: Select multiple candidates for bulk operations
- [ ] **Export Functionality**: CSV/Excel export with custom fields
- [ ] **Import Functionality**: Bulk import from CSV/Excel
- [ ] **Advanced Filters**: Date ranges, custom fields, saved filters
- [ ] **Column Customization**: Show/hide columns, reorder columns
- [ ] **Infinite Scroll**: Replace pagination with infinite scroll
- [ ] **Real-time Updates**: WebSocket updates for live data

### Performance Optimizations
- [ ] **Virtual Scrolling**: For large datasets
- [ ] **Memoization**: React.memo for table rows
- [ ] **Debounced Search**: Reduce API calls during typing
- [ ] **Caching**: Cache frequently accessed data

## 🐛 Known Issues & Limitations

1. **Pagination**: Currently uses basic pagination (could be enhanced with infinite scroll)
2. **Real-time Updates**: No live updates when other users modify data
3. **Bulk Operations**: No multi-select functionality yet
4. **Export/Import**: Placeholder functionality only

## 📱 Browser Support

- **Chrome**: 90+ ✅
- **Firefox**: 88+ ✅
- **Safari**: 14+ ✅
- **Edge**: 90+ ✅
- **Mobile Safari**: iOS 14+ ✅
- **Chrome Mobile**: Android 8+ ✅

## 🔧 Development Notes

### Prerequisites
- Node.js 20+
- React 18.3.1
- Redux Toolkit 2.2.6
- Tailwind CSS 3.4.14

### Development Commands
```bash
# Start development server
npm run dev

# Run linting
npm run lint

# Build for production
npm run build
```

### Code Style
- **ESLint**: Enforced code style
- **Prettier**: Code formatting
- **Component naming**: PascalCase for components
- **File structure**: Feature-based organization

---

**Built with ❤️ using React + Redux + Tailwind + shadcn/ui**