import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const JobRequisitionFormSimple = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formData, setFormData] = useState({
    jobTitle: '',
    requisitionDate: new Date().toISOString().split('T')[0],
    department: '',
    requisitionOwner: '',
    jobType: '',
    employmentCategory: '',
    location: '',
    priority: 'Medium',
    numberOfPositions: 1,
    jobDescription: '',
    requiredSkills: '',
    experienceRequired: 0
  })

  const { token, user } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const userData = response.data.data || []
      setUsers(userData)

    } catch (err) {
      setError('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const departmentOptions = [
    'Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'numberOfPositions' || name === 'experienceRequired' ? parseInt(value) || 0 : value
    }))
  }

  const validateForm = () => {
    const errors = []

    if (!formData.jobTitle.trim()) errors.push('Job Title is required')
    if (formData.jobTitle.length < 5) errors.push('Job Title must be at least 5 characters')
    if (!formData.requisitionDate) errors.push('Requisition Date is required')
    if (!formData.department) errors.push('Department is required')
    if (!formData.requisitionOwner) errors.push('Requisition Owner is required')
    if (!formData.jobType) errors.push('Job Type is required')
    if (!formData.employmentCategory) errors.push('Employment Category is required')
    if (!formData.location) errors.push('Location is required')
    if (!formData.jobDescription.trim()) errors.push('Job Description is required')
    if (formData.jobDescription.length < 50) errors.push('Job Description must be at least 50 characters')
    if (!formData.requiredSkills.trim()) errors.push('Required Skills is required')
    if (formData.numberOfPositions < 1) errors.push('Number of positions must be at least 1')
    if (formData.experienceRequired < 0) errors.push('Experience required cannot be negative')

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const validationErrors = validateForm()
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '))
      return
    }

    try {
      setSubmitting(true)

      // Prepare data with required fields
      const submitData = {
        ...formData,
        createdBy: user.id
      }

      // Create FormData to handle multipart/form-data format expected by backend
      const submitFormData = new FormData()

      // Add all form fields to FormData with proper type conversion
      Object.keys(submitData).forEach(key => {
        if (submitData[key] !== undefined && submitData[key] !== null && submitData[key] !== '') {
          // Convert numbers to strings for FormData but keep the original type for validation
          const value = typeof submitData[key] === 'number' ? submitData[key].toString() : submitData[key]
          submitFormData.append(key, value)
        }
      })

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/job-requisitions`,
        submitFormData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      setSuccess('Job requisition created successfully!')

      // Reset form after success
      setTimeout(() => {
        navigate('/job-requisitions')
      }, 1500)

    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to create job requisition'
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }


  return (
    <div style={{
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <h1 style={{
        fontSize: '24px',
        marginBottom: '20px',
        color: '#333'
      }}>
        Create Job Requisition
      </h1>

      {/* Status Messages */}
      {error && (
        <div style={{
          backgroundColor: '#fee',
          border: '1px solid #fcc',
          padding: '15px',
          marginBottom: '20px',
          borderRadius: '5px',
          color: '#c00'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: '#efe',
          border: '1px solid #cfc',
          padding: '15px',
          marginBottom: '20px',
          borderRadius: '5px',
          color: '#060'
        }}>
          <strong>Success:</strong> {success}
        </div>
      )}

      {loading && (
        <div style={{
          backgroundColor: '#ffa',
          border: '1px solid #ff8',
          padding: '15px',
          marginBottom: '20px',
          borderRadius: '5px',
          color: '#880'
        }}>
          Loading users...
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #ddd' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

          {/* Job Title */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Job Title *
            </label>
            <input
              type="text"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleInputChange}
              placeholder="Enter job title"
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Requisition Date */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Requisition Date *
            </label>
            <input
              type="date"
              name="requisitionDate"
              value={formData.requisitionDate}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Department */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Department *
            </label>
            <select
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="">Select department</option>
              {departmentOptions.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Requisition Owner */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Requisition Owner *
            </label>
            <select
              name="requisitionOwner"
              value={formData.requisitionOwner}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="">Select owner</option>
              {users.filter(u => ['admin', 'hr_manager', 'hiring_manager'].includes(u.role)).map(user => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName} ({user.role})
                </option>
              ))}
            </select>
          </div>

          {/* Job Type */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Job Type *
            </label>
            <select
              name="jobType"
              value={formData.jobType}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="">Select job type</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Hourly">Hourly</option>
            </select>
          </div>

          {/* Employment Category */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Employment Category *
            </label>
            <select
              name="employmentCategory"
              value={formData.employmentCategory}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="">Select category</option>
              <option value="Employee">Employee</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          {/* Location */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Location *
            </label>
            <select
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="">Select location</option>
              <option value="USA">USA</option>
              <option value="India">India</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Priority *
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {/* Number of Positions */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Number of Positions *
          </label>
          <input
            type="number"
            name="numberOfPositions"
            value={formData.numberOfPositions}
            onChange={handleInputChange}
            min="1"
            max="999"
            required
            style={{
              width: '200px',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        </div>

        {/* Job Description */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Job Description *
          </label>
          <textarea
            name="jobDescription"
            value={formData.jobDescription}
            onChange={handleInputChange}
            placeholder="Enter job description"
            required
            rows={5}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Required Skills */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Required Skills *
          </label>
          <textarea
            name="requiredSkills"
            value={formData.requiredSkills}
            onChange={handleInputChange}
            placeholder="Enter required skills (comma separated)"
            required
            rows={3}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Experience Required */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Experience Required (years) *
          </label>
          <input
            type="number"
            name="experienceRequired"
            value={formData.experienceRequired}
            onChange={handleInputChange}
            min="0"
            max="99"
            required
            style={{
              width: '200px',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={() => navigate('/job-requisitions')}
            style={{
              backgroundColor: '#6c757d',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: submitting ? '#cccccc' : '#28a745',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontWeight: 'bold'
            }}
          >
            {submitting ? 'Creating...' : 'Create Job Requisition'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default JobRequisitionFormSimple