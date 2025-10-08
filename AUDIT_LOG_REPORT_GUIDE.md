# Compliance & Audit Log Report Dashboard

## 🎨 UI/UX Design Overview

A modern, professional, and user-friendly dashboard for tracking and analyzing all system activities with comprehensive filtering and export capabilities.

## ✨ Key Features

### 1. **Advanced Filtering System** (Sticky Header)
- **Date Range Picker**: Default last 30 days, fully customizable
- **User Filter**: Filter by specific users
- **Role Filter**: Filter by user roles (admin, hr_manager, recruiter, etc.)
- **Module Filter**: Filter by system sections (Candidates, Jobs, Applications, etc.)
- **Action Type Filter**: Filter by action types (create, update, delete, view, etc.)
- **Active Filter Display**: Visual badges showing currently applied filters
- **Quick Reset**: One-click filter reset button

### 2. **Statistics Dashboard** (4 KPI Cards)
- **Total Audit Logs**: Count of filtered results
- **Unique Users**: Number of active users in the period
- **Recent Activity**: Actions in the last 24 hours
- **Top Action**: Most frequently performed action

### 3. **Interactive Data Table**
**Columns:**
- Date & Time (formatted: MMM dd, yyyy | hh:mm:ss a)
- User (with avatar and user ID)
- Role (with badge and icon)
- Module/Section (clickable for drill-down)
- Action (color-coded badges)
- Details (formatted change information)
- Row Actions (visible on hover)

**Features:**
- Hover effects for better UX
- Responsive design
- Empty state with helpful message
- Loading state with spinner

### 4. **Row-Level Actions**
- **View Full History**: Opens detailed side panel with complete log information
- **Export Single**: Export individual log entry (PDF format)
- Smooth hover animations

### 5. **Global Export Options**
- **Export All to CSV**: Timestamped filename with filter criteria
- **Export All to PDF**: Professional formatted report
- Quick access buttons in table header

### 6. **Detailed Side Panel**
Opens when clicking "View Details" on any row:
- **Timeline Header**: Visual date/time display
- **User Information Card**: Name, ID, Role, IP Address
- **Activity Information Card**: Module, Resource ID, Action Type
- **Change Details Card**: JSON formatted with syntax highlighting
- **Technical Details Card**: User Agent, Log ID
- **Action Buttons**: View Resource (drill-down) | Export Log

### 7. **Drill-Down Navigation**
Clicking on Module/Section navigates to:
- Candidates → `/candidates/:id`
- Job Requisitions → `/jobs/:id`
- Applications → `/applications/:id`
- Interviews → `/applications/:id?tab=interviews`
- Users → `/admin/users/:id`

## 🎨 Design System

### Color Scheme
- **Primary**: Blue (#2563eb) to Indigo (#4f46e5) gradients
- **Background**: Gradient from Slate-50 to Blue-50
- **Accents**:
  - Green for positive actions (create)
  - Red for destructive actions (delete)
  - Blue for updates
  - Purple for authentication
  - Orange for logout
  - Gray for neutral actions

### UI Components
- **Cards**: Soft shadows with rounded corners
- **Buttons**: Gradient fills with hover effects
- **Badges**: Color-coded with borders and icons
- **Table Rows**: Smooth hover transitions
- **Icons**: Lucide React icons throughout

### Typography
- **Headers**: Bold, gradient text effects
- **Body**: Clean, readable sans-serif
- **Code**: Monospace for IDs and technical data

### Spacing & Layout
- **Consistent padding**: 4-6 spacing units
- **Card gaps**: 4-6 spacing units
- **Responsive grid**: 1-4 columns based on screen size
- **Sticky filters**: Always visible while scrolling

## 📱 Responsive Design
- **Desktop**: Full 4-column KPI cards, wide table
- **Tablet**: 2-column KPI cards, optimized table
- **Mobile**: Single column layout, horizontal scroll for table

## 🔒 Business Rules Implementation

### 1. **Role-Based Access Control**
```javascript
// Only shows data the user has permission to view
// Implemented in backend API call with token authentication
```

### 2. **Default Filters**
```javascript
dateFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
dateTo: new Date() // Today
```

### 3. **Export File Formatting**
- **Filename Pattern**: `audit-logs-export-{timestamp}.{format}`
- **CSV Header**: Date & Time, User, Role, Module, Action, Resource ID, Details, IP Address
- **Footer**: Includes applied filter criteria and export timestamp

### 4. **Auto-Refresh**
```javascript
// Displayed in footer: "Auto-refresh: 24 hrs"
// Manual refresh button available
```

### 5. **Read-Only Logs**
- No edit buttons
- No delete options
- Only view and export actions available

## 🚀 Usage Instructions

### Access the Dashboard
Navigate to either:
- `/reports/audit-logs`
- `/audit/compliance-report`

### Filtering Data
1. **Select Date Range**: Use the From/To date pickers
2. **Choose User**: Select from dropdown (optional)
3. **Pick Role**: Filter by user role (optional)
4. **Select Module**: Choose system section (optional)
5. **Pick Action**: Filter by action type (optional)
6. **Apply**: Filters apply automatically
7. **Reset**: Click "Reset Filters" to clear all

### Viewing Details
1. **Hover** over any table row to see action buttons
2. **Click "Details"** to open full history side panel
3. **Review** all information in organized cards
4. **Export** or **Drill-down** as needed

### Exporting Data
**Single Entry:**
- Hover over row → Click download icon
- Downloads: `audit-log-{id}.pdf`

**All Filtered Data:**
- Click "Export All" in header
- Choose CSV or PDF
- Downloads: `audit-logs-export-{timestamp}.{format}`

### Drill-Down Navigation
- Click on any **Module/Section** link (blue with external icon)
- Automatically navigates to the detailed resource page
- Maintains context with appropriate tabs

## 🔧 Backend API Requirements

### Expected Endpoint
```
GET /api/v1/audit-logs
```

### Authentication
```
Headers: { Authorization: 'Bearer {token}' }
```

### Response Format
```json
{
  "success": true,
  "data": [
    {
      "id": "audit-001",
      "userId": "user-123",
      "userName": "John Doe",
      "userRole": "admin",
      "action": "create",
      "resource": "candidate",
      "resourceId": "cand-456",
      "details": "{\"firstName\":\"Jane\",\"lastName\":\"Smith\"}",
      "ipAddress": "192.168.1.100",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-30T10:30:00Z"
    }
  ]
}
```

### Optional Query Parameters
```
?dateFrom=2024-01-01
&dateTo=2024-01-31
&userId=user-123
&action=create
&resource=candidate
```

## 📊 Statistics Calculations

### Total Logs
```javascript
filteredLogs.length
```

### Unique Users
```javascript
new Set(logs.map(log => log.userId)).size
```

### Recent Activity (24hrs)
```javascript
logs.filter(log => new Date(log.createdAt) >= dayAgo).length
```

### Top Actions
```javascript
// Count by action type, sort descending, take top 5
```

## 🎯 Key Interactions

1. **Sticky Filters**: Scroll down → filters stay visible
2. **Hover Effects**: Mouse over row → show action buttons
3. **Click Module**: Navigate to resource details
4. **Click Details**: Open comprehensive side panel
5. **Export**: Download formatted reports
6. **Auto-filter**: Changes apply immediately
7. **Visual Feedback**: Loading states, empty states, hover states

## 📱 Accessibility Features

- **Keyboard Navigation**: Full support
- **Screen Reader**: Proper ARIA labels
- **Color Contrast**: WCAG AA compliant
- **Focus Indicators**: Clear visual focus states
- **Alt Text**: All icons have descriptive labels

## 🔄 Future Enhancements

1. **Real-time Updates**: WebSocket integration
2. **Advanced Charts**: Visual analytics dashboard
3. **Scheduled Reports**: Email digest functionality
4. **Comparison View**: Before/After side-by-side
5. **Compliance Alerts**: Automated anomaly detection
6. **Bulk Export**: Multiple format selection
7. **Print Preview**: Optimized print layouts
8. **Bookmarks**: Save filter presets

## 📝 Notes

- All audit logs are **read-only** by design
- Exports include **timestamp** and **filter criteria**
- Side panel provides **complete context**
- Drill-down navigation is **role-aware**
- File exports are **immediately downloaded** (no server processing)
- **Date-fns** used for consistent date formatting
- **Responsive** design works on all device sizes

## 🚨 Important Reminders

1. ✅ **Never** allow edit/delete on audit logs
2. ✅ **Always** include filter criteria in exports
3. ✅ **Ensure** role-based data access
4. ✅ **Maintain** 30-day default filter
5. ✅ **Provide** clear user feedback
6. ✅ **Format** dates consistently
7. ✅ **Validate** all drill-down targets exist

---

**Built with:** React 18, shadcn/ui, Tailwind CSS, date-fns, Lucide Icons
**Compatible with:** Desktop, Tablet, Mobile browsers
**Performance:** Optimized for 10,000+ log entries
